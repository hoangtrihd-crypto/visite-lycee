// v35 (anh LE) : kéo co. Sức kéo đo bằng nhịp hò « dô… ta! » : bấm đúng tiếng « ta » thì lực cao, bấm bừa thì trượt chân, mất sức.
// Máy người mở (chủ) giữ trạng thái ván, gửi cho mọi người ; mỗi máy tự chấm nhịp của mình nên mạng chậm không làm mất lực.
//   trạng thái S : { id, c: 'keo', n (người mỗi đội), md (mức máy), ph: 'keo' | 'nghi' | 'het', hiep, t0 (giờ máy chủ của tiếng « ta » đầu tiên), P (ms một nhịp),
//     x (tâm dây, m ; âm = về phía đội đỏ), k (nhịp đã tính xong), f: [lực đỏ, lực xanh] (0…1,2), d: [hiệp thắng], r: [[uid | 0…], […]], th (đội thắng hiệp / trận) }
// Trục dây = X của sân (tây → đông) ; đội 0 đỏ ở phía tây, đội 1 xanh ở phía đông.
import * as THREE from 'three';
import { taoVdv, cfgMay, cfgDoi, kep, muot } from './vdv.js';

export const DOI = [{ ten: 'Đỏ', mau: '#d4342c' }, { ten: 'Xanh', mau: '#2368d8' }];
export const THANG = 2, NHIP = [1700, 1550, 1400], DAT = .08, HONG = .3;   // m phải kéo ; ms một nhịp theo hiệp ; giây lệch vẫn được 100 ; giây lệch là 0 điểm
const TEN_MAY = [['Minh', 'Lan', 'Hùng', 'Hoa', 'Tuấn'], ['Sơn', 'Mai', 'Dũng', 'Thảo', 'Nam']];
const SUC = { de: 48, vua: 63, kho: 78 }, TOI_DA = 24, Y_DAY = .92, KHOANG = 1.12, DAU = 1.5;
const lay = (tb, lech) => kep(tb + (Math.random() + Math.random() + Math.random() - 1.5) * lech, 0, 100);
export const diemNhip = e => (e <= DAT ? 100 : e >= HONG ? 0 : Math.round(100 * (HONG - e) / (HONG - DAT)));   // e : giây lệch so với tiếng « ta »

export function vanMoi(id, gio, { n = 5, md = 'vua', toi = 0, uid }) {
  const r = [Array(n).fill(0), Array(n).fill(0)]; r[toi][0] = uid;
  return { id, c: 'keo', n, md, ph: 'keo', hiep: 1, t0: gio + 5200, P: NHIP[0], x: 0, k: -1, f: [0, 0], d: [0, 0], r, th: -1 };
}
// máy chủ : tính từng nhịp. cham(uid, hiep, k) → điểm 0…100, hoặc null nếu chưa nhận được
export function chuTri(S, gio, cham, coMat) {
  for (const d of S.r) for (let i = 0; i < d.length; i++) if (d[i] && !coMat(d[i])) d[i] = 0;   // ai ra về thì máy đứng thay
  if (S.ph === 'nghi' && gio > S.tn) { S.ph = 'keo'; S.hiep++; S.P = NHIP[Math.min(2, S.hiep - 1)]; S.x = 0; S.k = -1; S.f = [0, 0]; S.t0 = gio + 4200; S.th = -1; delete S.tn; return true; }
  if (S.ph !== 'keo') return false;
  const k = S.k + 1, qua = gio - (S.t0 + k * S.P); if (qua < HONG * 1000 + 40) return false;
  const ng = S.r.map(d => d.filter(Boolean).map(u => cham(u, S.hiep, k)));
  if (ng.flat().some(q => q === null) && qua < Math.min(1150, S.P - 80)) return false;   // còn chờ điểm của bạn ở xa
  const f = S.r.map((d, b) => {
    const L = ng[b].map(q => q || 0), tbNg = L.length ? L.reduce((a, q) => a + q, 0) / L.length : 0;
    for (let i = L.length; i < S.n; i++) L.push(ng[b].length ? .5 * lay(63, 40) + .5 * tbNg : lay(SUC[S.md] || 63, 44));   // bạn máy cùng đội kéo theo nhịp của người chơi
    const tb = L.reduce((a, q) => a + q, 0) / L.length / 100; return Math.round((L.every(q => q >= 65) ? tb * 1.2 : tb) * 100) / 100;   // cả đội cùng trúng nhịp : thưởng 20 %
  });
  S.k = k; S.f = f; S.x = Math.round(kep(S.x + (f[1] - f[0]) * .8, -THANG - .4, THANG + .4) * 100) / 100;
  if (Math.abs(S.x) >= THANG || k >= TOI_DA) {
    S.th = S.x < 0 ? 0 : S.x > 0 ? 1 : f[0] >= f[1] ? 0 : 1; S.d[S.th]++; if (S.d[S.th] >= 2) { S.ph = 'het'; } else { S.ph = 'nghi'; S.tn = gio + 5500; }
  }
  return true;
}

// ---------- cảnh : dây, vạch, hai đội ----------
export function taoKeoCo(ctx) {   // ctx : { scene, lib(), nho (điện thoại), cfgCua(uid), tenCua(uid) }
  const san = new THREE.Group(), DAI = 17, M = 96, K = 7, RONG = .024; san.visible = false; ctx.scene.add(san);
  const nen = new THREE.Mesh(new THREE.PlaneGeometry(20, 6), new THREE.ShadowMaterial({ opacity: .36, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); nen.rotation.x = -Math.PI / 2; nen.position.y = .012; nen.receiveShadow = true; nen.renderOrder = 1; san.add(nen);
  const vach = (x, rong, mau, dai = 2.6) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(rong, dai), new THREE.MeshBasicMaterial({ color: mau, transparent: true, opacity: .8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.rotation.x = -Math.PI / 2; m.position.set(x, .015, 0); san.add(m); };
  vach(0, .07, 0xf4f0e4); vach(-THANG, .09, 0xe0564c); vach(THANG, .09, 0x4f8cf0);
  // dây thừng : ống mềm, mỗi khung đặt lại các vòng
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 64; { const g = cv.getContext('2d'); g.fillStyle = '#b99a63'; g.fillRect(0, 0, 64, 64); g.lineWidth = 9; for (let i = -64; i < 128; i += 21) { g.strokeStyle = '#8d6f3f'; g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 64, 64); g.stroke(); g.strokeStyle = '#d8bd86'; g.lineWidth = 3; g.beginPath(); g.moveTo(i + 9, 0); g.lineTo(i + 73, 64); g.stroke(); g.lineWidth = 9; } }
  const tx = new THREE.CanvasTexture(cv); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.colorSpace = THREE.SRGBColorSpace;
  const G = new THREE.BufferGeometry(), vt = new Float32Array((M + 1) * K * 3), ph = new Float32Array((M + 1) * K * 3), uv = new Float32Array((M + 1) * K * 2), ix = [];
  for (let i = 0; i <= M; i++) for (let j = 0; j < K; j++) { const a = j / (K - 1) * Math.PI * 2, o = i * K + j; ph.set([0, Math.sin(a), Math.cos(a)], o * 3); uv.set([i / M * DAI * 4, j / (K - 1)], o * 2); if (i < M && j < K - 1) ix.push(o, o + 1, o + K, o + 1, o + K + 1, o + K); }
  G.setAttribute('position', new THREE.BufferAttribute(vt, 3)); G.setAttribute('normal', new THREE.BufferAttribute(ph, 3)); G.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); G.setIndex(ix);
  const day = new THREE.Mesh(G, new THREE.MeshLambertMaterial({ map: tx, side: THREE.DoubleSide })); day.frustumCulled = false; day.castShadow = true; san.add(day);
  // nơ đỏ ở giữa dây
  const no = new THREE.Group(), mNo = new THREE.MeshLambertMaterial({ color: 0xd01c1c, side: THREE.DoubleSide }); no.add(new THREE.Mesh(new THREE.CylinderGeometry(.042, .042, .1, 10).rotateZ(Math.PI / 2), mNo));
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.07, .34), mNo); m.position.set(s * .03, -.19, .035); m.rotation.z = s * .16; no.add(m); } san.add(no);

  let S = null, doi = [[], []], khoa = '', x = 0, v = 0, cang = [0, 0], kCu = -1, hCu = 0, rung = 0; const cuc = new THREE.Vector3();
  const xNguoi = (b, i) => (b ? 1 : -1) * (DAU + i * KHOANG);
  function xepDoi() {
    const j = S.r.map((d, b) => d.map((u, i) => (u ? u + ':' + JSON.stringify(ctx.cfgCua(u)) : 'may' + b + i)));
    const kk = JSON.stringify(j); if (kk === khoa) return; khoa = kk;
    for (const b of [0, 1]) {
      const cu = doi[b]; doi[b] = j[b].map((kh, i) => { const co = cu.find(o => o && o.kh === kh && o.i === i); if (co) { co.giu = true; return co; }
        const u = S.r[b][i], V = taoVdv(ctx.lib(), u ? cfgDoi(ctx.cfgCua(u), DOI[b].mau) : cfgMay(i * 2 + b, DOI[b].mau), san, { ten: u ? ctx.tenCua(u) : '', mauTen: b ? '#9cc4ff' : '#ffb0aa' });
        const ben = i % 2 ? 1 : -1, yaw = b ? Math.PI : 0, tr = (b ? -1 : 1) * ben;   // ben : đứng phía nam (+Z) hay bắc dây ; tr : dây nằm bên trái (+1) hay bên phải mình
        const o = { V, kh, i, b, ben, tr, giu: true, pha: Math.random() * 6, truot: 0, lech: tr > 0 ? { L: [.34, .1], R: [-.1, -.15] } : { R: [.34, -.1], L: [-.1, .15] } };
        V.dat(xNguoi(b, i) + x, ben * .21, yaw, o.lech.L, o.lech.R); return o; });
      for (const o of cu) if (!o.giu) o.V.libere(); for (const o of doi[b]) o.giu = false;
    }
  }
  function datDay() {   // đầu dây sau người cuối cùng thả xuống đất
    const cuoi = DAU + ((S?.n || 5) - 1) * KHOANG + .1; let o = 0;
    for (let i = 0; i <= M; i++) {
      const s = (i / M - .5) * DAI, a = Math.max(0, Math.abs(s) - cuoi), roi = Math.min(1, a / 1.05); let X = s, y = Y_DAY - (Y_DAY - RONG - .004) * muot(roi), z = Math.sin(i * .7) * .09 * kep((a - .7) * 2, 0, 1);
      const giua = Math.max(0, 1 - Math.abs(s) / cuoi); y += (Math.sin(s * 3.1 + rung * 9) * .012 + Math.sin(s * 7 - rung * 13) * .006) * giua * (cang[0] + cang[1]) - (1 - Math.max(cang[0], cang[1])) * .05 * Math.max(0, 1 - Math.abs(s) / DAU);
      X = (a > 0 ? Math.sign(s) * (cuoi + a * .72) : s) + x;
      for (let j = 0; j < K; j++, o += 3) { vt[o] = X; vt[o + 1] = y + ph[o + 1] * RONG; vt[o + 2] = z + ph[o + 2] * RONG; }
    }
    G.attributes.position.needsUpdate = true; no.position.set(x, Y_DAY - (1 - Math.max(cang[0], cang[1])) * .05, 0); no.rotation.x = Math.sin(rung * 5) * .12 * (cang[0] + cang[1]);
  }
  return {
    san, get S() { return S; }, get x() { return x; }, doi: () => doi,
    dong() { S = null; khoa = ''; for (const d of doi) for (const o of d) o.V.libere(); doi = [[], []]; san.visible = false; x = v = 0; },
    // gio : giờ máy chủ (ms) ; hien : có vẽ không (ở xa thì thôi)
    image(dt, s, gio, hien) {
      if (!s) { if (S) this.dong(); return; }
      S = s; san.visible = hien; if (!hien) return; xepDoi();
      if (S.hiep !== hCu) { hCu = S.hiep; if (S.k < 1) x = S.x; for (const d of doi) for (const o of d) { o.V.dongTac(null); o.V.dat(xNguoi(o.b, o.i) + x, o.ben * .21, o.b ? Math.PI : 0, o.lech.L, o.lech.R); } }
      const vCu = x; x += (S.x - x) * (1 - Math.exp(-dt * 3.2)); v += ((x - vCu) / Math.max(dt, .001) - v) * Math.min(1, dt * 12);
      // căng dây theo nhịp : dồn sức ở tiếng « ta », nhả dần tới nhịp sau
      const q = (gio - S.t0) / S.P, chay = S.ph === 'keo' && q > -1.6, u = q - Math.floor(q);   // u = 0 : tiếng « ta »
      const don = chay ? (u < .5 ? Math.exp(-u * 3.2) : .12 + .5 * muot((u - .84) / .16)) : 0; rung += dt * (chay ? 1 : .2);
      for (const b of [0, 1]) { const luc = S.k >= 0 ? kep(S.f[b], .3, 1.2) : .7, dich = chay ? .28 + .72 * don * luc : .08; cang[b] += (dich - cang[b]) * Math.min(1, dt * (dich > cang[b] ? 16 : 6)); }
      datDay();
      const xong = S.ph !== 'keo';
      for (const d of doi) for (const o of d) {
        o.truot = Math.max(0, o.truot - dt); const { V } = o, c = cang[o.b] * (1 - .8 * Math.sin(o.truot / .5 * Math.PI)), thang = S.th === o.b;
        if (xong) { if (!o.nghi) o.nghi = .25 + Math.random() * .5; o.nghi -= dt; if (o.nghi <= 0) { o.nghi = 1e9; V.dongTac(thang ? (o.i % 2 ? 'cheer' : 'victory_celebration') : (o.i % 2 ? 'defeat_02' : 'depressed')); } } else { o.nghi = 0; if (V.clip) V.dongTac(null); }
        if (!V.clip) { V.pos.x = xNguoi(o.b, o.i) + x; V.pos.z = o.ben * .21; V.vel.set(v, 0, 0); V.yaw = o.b ? Math.PI : 0; }
        const nhap = Math.sin(gio * .0021 + o.pha) * .02;
        const buong = xong ? 1 : 0; o.bg = (o.bg || 0) + (buong - (o.bg || 0)) * Math.min(1, dt * 5);
        V.maj(dt, { lech: o.lech, ha: .04 + .08 * c, nga: (.2 + .36 * c + nhap) * (1 - o.bg), lui: (.08 + .2 * c) * (1 - o.bg), xoay: o.tr * .3 * (1 - o.bg), nguong: .13, moGoi: .3, yawChan: { L: .25, R: -.25 }, sau: (T, w) => {
          const s = o.b ? -1 : 1, X = T.pos.x, yD = Y_DAY; w *= 1 - o.bg;
          for (const [t, dx] of [[o.tr > 0 ? 'L' : 'R', .0], [o.tr > 0 ? 'R' : 'L', -.2]]) { const k = t === 'L' ? 1 : -1; cuc.set(s * .5, -1, s * k * .7); T.tay(t, _d.set(X - s * dx, yD + .01, o.ben * .035), cuc, w); }
          T.nhinVe(_d.set(-s * 3 + x, 1.15, 0), .8, (.2 + .36 * c) * (1 - o.bg));
        } });
      }
    },
    truotChan(b, i) { const o = doi[b]?.[i]; if (o) o.truot = .5; },
  };
}
const _d = new THREE.Vector3();
