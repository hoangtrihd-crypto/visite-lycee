// v35 (anh LE : kéo co và cầu lông) : vận động viên. Thân người lấy dáng đứng của Tripo, còn chân, tay thì tính bằng hình học :
// mỗi bàn chân đặt cố định trên mặt sân, chỉ rời đất khi bước, nên không bao giờ trượt hay bay.
// Đơn vị : mét, trong nhóm « san » (tỉ lệ × 39,37, không xoay). Nhân vật nhìn về +X khi yaw = 0.
import * as THREE from 'three';
import { construire, DEFAUT, HS_NAM, NU } from './perso.js';
import { xuong, xoayOs, TRAI, LEN } from './tu_the.js';

const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion();
const _a = V(), _b = V(), _c = V(), _n = V(), _p = V(), _k = V(), _q = Q(), _q2 = Q(), _q3 = Q();
export const kep = (x, a, b) => Math.min(b, Math.max(a, x));
export const muot = u => { u = kep(u, 0, 1); return u * u * (3 - 2 * u); };
export const gocGan = d => Math.atan2(Math.sin(d), Math.cos(d));

// quay xương « os » cho « con » nằm về hướng d (hệ thế giới)
export function quay(os, con, d, w = 1) {
  os.getWorldPosition(_a); con.getWorldPosition(_b); _b.sub(_a).normalize(); _c.copy(d).normalize();
  _q.setFromUnitVectors(_b, _c); os.getWorldQuaternion(_q2); os.parent.getWorldQuaternion(_q3);
  os.quaternion.slerp(_q3.invert().multiply(_q.multiply(_q2)), kep(w, 0, 1)); os.updateMatrixWorld(true);
}
// hai đốt (đùi + cẳng chân, bắp tay + cẳng tay) đưa đầu mút tới « dich » ; cuc : hướng gập của gối / khuỷu
export function haiDot(goc, giua, cuoi, dich, cuc, w = 1) {
  const A = goc.getWorldPosition(V()), B = giua.getWorldPosition(V()), C = cuoi.getWorldPosition(V());
  const L1 = A.distanceTo(B), L2 = B.distanceTo(C); _n.copy(dich).sub(A);
  const d = kep(_n.length(), Math.abs(L1 - L2) + 1e-3, (L1 + L2) * .998); _n.normalize();
  const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  _p.copy(cuc).addScaledVector(_n, -cuc.dot(_n)); if (_p.lengthSq() < 1e-6) _p.set(0, 1, 0); _p.normalize();
  _k.copy(A).addScaledVector(_n, a).addScaledVector(_p, h); const D = A.clone().addScaledVector(_n, d), K = _k.clone();
  quay(goc, giua, K.clone().sub(A), w); giua.getWorldPosition(K); quay(giua, cuoi, D.sub(K), w);
}

const dem = document.createElement('canvas'); dem.width = dem.height = 64;
{ const g = dem.getContext('2d'), r = g.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, 'rgba(0,0,0,.55)'); r.addColorStop(.5, 'rgba(0,0,0,.3)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }
let matBong = null;

// màu áo của đội : hai kiểu trang phục thể thao, nam và nữ
// v37 : lấy lần lượt trong cả 11 người mẫu (theo số thứ tự i, mọi máy thấy giống nhau)
const CAO = [1.68, 1.58, 1.72, 1.6, 1.74, 1.66];
export function cfgMay(i, mau) {
  const nu = i % 2 === 1, c = nu ? NU[(i >> 1) % NU.length] : HS_NAM[((i >> 1) * 3) % HS_NAM.length], taille = CAO[i % CAO.length];
  return { ...DEFAUT, corps: c, tete: c, haut: nu ? HS_NAM[(i >> 1) % HS_NAM.length] : c, bas: nu ? 'garcon' : c, chaussures: c, taille, couleurs: { haut: mau, bas: '#20283c', chaussures: null } };
}
export const cfgDoi = (cfg, mau) => ({ ...DEFAUT, ...cfg, couleurs: { ...DEFAUT.couleurs, ...(cfg?.couleurs || {}), haut: mau } });

export function nhanTen(ten, mau = '#fff') {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const g = cv.getContext('2d'); g.font = '700 32px system-ui,sans-serif';
  const t = ten.length > 14 ? ten.slice(0, 13) + '…' : ten, w = Math.min(244, g.measureText(t).width + 30); g.fillStyle = 'rgba(0,0,0,.6)'; g.beginPath(); g.roundRect(128 - w / 2, 9, w, 46, 22); g.fill();
  g.fillStyle = mau; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 128, 33); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false })); s.scale.set(.9, .225, 1); s.renderOrder = 6; return s;
}

export function taoVdv(lib, cfg, san, { ten = '', mauTen = '#fff' } = {}) {
  san.updateWorldMatrix(true, false);
  const p = construire(lib, cfg), O = p.objet, os = xuong(O), h = (cfg.taille || 1.65); san.add(O);
  for (const m of p.meshes) m.castShadow = true;
  matBong ||= new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(dem), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const bong = new THREE.Mesh(new THREE.PlaneGeometry(.95, .95), matBong); bong.rotation.x = -Math.PI / 2; bong.renderOrder = 2; san.add(bong);
  const nhan = ten ? nhanTen(ten, mauTen) : null; if (nhan) san.add(nhan);
  // tư thế đứng : đo cổ chân cao bao nhiêu, bàn chân hướng thế nào
  O.position.set(0, 0, 0); O.rotation.set(0, 0, 0); O.updateMatrixWorld(true); p.maj(.001, 0); O.updateMatrixWorld(true); p.maj(.001, 0); O.updateMatrixWorld(true); const u = san.scale.x || 1;
  const qChan = {}, caoChan = {}, qSan = Q(); O.getWorldQuaternion(qSan).invert();
  for (const c of ['L', 'R']) { qChan[c] = qSan.clone().multiply(os[c + '_Foot'].getWorldQuaternion(Q())); caoChan[c] = san.worldToLocal(os[c + '_Foot'].getWorldPosition(V())).y; }
  const hong0 = san.worldToLocal(os.Hip.getWorldPosition(V())).y, dai = san.worldToLocal(os.L_Thigh.getWorldPosition(V())).distanceTo(san.worldToLocal(os.L_Calf.getWorldPosition(V()))) + san.worldToLocal(os.L_Calf.getWorldPosition(V())).distanceTo(san.worldToLocal(os.L_Foot.getWorldPosition(V())));
  const chan = { L: { p: V(), yaw: 0, b: null, cao: 0, chuc: 0 }, R: { p: V(), yaw: 0, b: null, cao: 0, chuc: 0 } };
  const T = {
    p, os, O, h, bong, nhan, chan, hong0, dai, pos: V(), vel: V(), yaw: 0, wIK: 1, clip: null,
    dat(x, z, yaw, lechL, lechR) { this.pos.set(x, 0, z); this.vel.set(0, 0, 0); this.yaw = yaw; for (const [c, l] of [['L', lechL], ['R', lechR]]) { const f = chan[c]; lyTuong(f.p, l); f.yaw = yaw; f.b = null; f.cao = 0; } },
    // clip Tripo cả người (reo mừng, thất vọng…) : gốc di chuyển đi theo clip
    dongTac(ten) { if (ten === this.clip) return; this.clip = ten; p.dongTac(ten); },
    // chạy một khung. o : { lech: {L:[trước, trái], R:[…]}, ha (hạ hông, m), nga (ngả người ra sau, rad), lui (hông lùi ra sau, m), xoay (vặn thân sang trái, rad), nguong (chân lệch bao xa thì bước), sau(T) (đặt tay) }
    maj(dt, o) {
      const dep = p.maj(dt, 0); if (this.clip && dep) { this.pos.x += dep.x; this.pos.z += dep.z; }
      this.wIK += ((this.clip ? 0 : 1) - this.wIK) * Math.min(1, dt * 8); if (this.wIK < .01) this.wIK = 0; if (this.wIK > .99) this.wIK = 1;
      const w = this.wIK, F = this._f ||= V(), S = this._s ||= V(); F.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw)); S.set(F.z, 0, -F.x);   // F : trước ; S : trái
      O.rotation.y = this.yaw; O.position.set(this.pos.x, 0, this.pos.z); O.updateMatrixWorld(true);
      if (w > 0 && o) {
        buoc(dt, o);
        xoayOs(O, os.Hip, TRAI, -(o.nga || 0) * w); if (o.xoay) xoayOs(O, os.Hip, LEN, o.xoay * w); if (o.nghieng) xoayOs(O, os.Hip, F_TRUC, o.nghieng * w);
        // hông : đúng trên điểm « pos », lùi ra sau nếu đang ngả
        const H = san.worldToLocal(os.Hip.getWorldPosition(V())), mx = this.pos.x - F.x * (o.lui || 0), mz = this.pos.z - F.z * (o.lui || 0), my = hong0 - (o.ha || 0) + (o.nhay || 0);
        O.position.x += (mx - H.x) * w; O.position.z += (mz - H.z) * w; O.position.y += (my - H.y) * w; O.updateMatrixWorld(true);
        // chân nào với không tới thì hạ hông xuống thêm
        let xuongThem = 0; for (const c of ['L', 'R']) { const A = san.worldToLocal(os[c + '_Thigh'].getWorldPosition(V())), f = chan[c], dx = f.p.x - A.x, dz = f.p.z - A.z, L = dai * .985, ng = Math.min(L * .96, Math.hypot(dx, dz)), cao = Math.sqrt(L * L - ng * ng), y = f.cao + caoChan[c] + (o.nhay || 0); xuongThem = Math.max(xuongThem, A.y - (y + cao)); }
        if (xuongThem > 0) { O.position.y -= xuongThem * w; O.updateMatrixWorld(true); }
        for (const c of ['L', 'R']) {
          const f = chan[c], s = c === 'L' ? 1 : -1, y = f.cao + caoChan[c] + (o.nhay || 0) + Math.sin(f.chuc) * .1; const D = san.localToWorld(V().set(f.p.x - Math.cos(f.yaw) * Math.sin(f.chuc) * .02, y, f.p.z));
          const cuc = V().copy(F).addScaledVector(S, s * (o.moGoi ?? .25)).addScaledVector(UP, .1);
          haiDot(os[c + '_Thigh'], os[c + '_Calf'], os[c + '_Foot'], D, cuc, w);
          const B = os[c + '_Foot']; _q.setFromAxisAngle(UP, f.yaw).multiply(_q2.setFromAxisAngle(TRAI, f.chuc)).multiply(qChan[c]); B.parent.getWorldQuaternion(_q3); B.quaternion.slerp(_q3.invert().multiply(_q), w); B.updateMatrixWorld(true);
        }
        o.sau?.(this, w);
      } else for (const c of ['L', 'R']) { const f = chan[c]; san.worldToLocal(os[c + '_Foot'].getWorldPosition(f.p)); f.p.y = 0; f.b = null; f.cao = 0; f.yaw = this.yaw; }   // đang chơi clip : ghi lại chỗ chân đứng để nối tiếp không giật
      const H = san.worldToLocal(os.Hip.getWorldPosition(_a)); bong.position.set(H.x, .02, H.z);
      if (nhan) { const D = san.worldToLocal(os.Head.getWorldPosition(_a)); nhan.position.set(D.x, D.y + .42, D.z); }
    },
    // tay : đưa bàn tay (c) tới điểm đích (mét, trong sân)
    tay(c, dich, cuc, w = 1) { haiDot(os[c + '_Upperarm'], os[c + '_Forearm'], os[c + '_Hand'], san.localToWorld(V().copy(dich)), cuc, w); },
    vaiO(c) { return san.worldToLocal(os[c + '_Upperarm'].getWorldPosition(V())); }, tayO(c) { return san.worldToLocal(os[c + '_Hand'].getWorldPosition(V())); },
    nhinVe(diem, w = .7, bu = 0) {   // quay đầu về phía một điểm
      const A = san.worldToLocal(os.Head.getWorldPosition(V())), d = V().copy(diem).sub(A), y = kep(gocGan(Math.atan2(-d.z, d.x) - this.yaw), -1, 1), x = kep(Math.atan2(d.y, Math.hypot(d.x, d.z)), -.5, .9);
      xoayOs(O, os.NeckTwist01, LEN, y * w * .5); xoayOs(O, os.Head, LEN, y * w * .5); xoayOs(O, os.Head, TRAI, (bu - x) * w);
    },
    libere() { san.remove(O); san.remove(bong); bong.geometry.dispose(); if (nhan) { san.remove(nhan); nhan.material.map.dispose(); nhan.material.dispose(); } p.libere(); },
  };
  function lyTuong(out, l, sau = 0) { const c = Math.cos(T.yaw), s = Math.sin(T.yaw); return out.set(T.pos.x + c * l[0] - s * l[1] + T.vel.x * sau, 0, T.pos.z - s * l[0] - c * l[1] + T.vel.z * sau); }
  function buoc(dt, o) {
    const v = Math.hypot(T.vel.x, T.vel.z), TG = kep(.27 - v * .032, .12, .27), dich = V();
    for (const c of ['L', 'R']) {
      const f = chan[c], b = f.b; if (!b) continue; b.t += dt; const u = Math.min(1, b.t / b.T);
      if (u < .75) lyTuong(b.den, o.lech[c], (b.T - b.t) + b.T * .55);
      const e = muot(u); f.p.lerpVectors(b.tu, b.den, e); f.yaw = b.y0 + gocGan(b.y1 - b.y0) * e; f.cao = Math.sin(Math.PI * u) * b.cao; f.chuc = Math.sin(Math.PI * u) * b.chuc * (1 - u);
      if (u >= 1) { f.b = null; f.cao = 0; f.chuc = 0; }
    }
    let hay = null, lon = 0;
    for (const c of ['L', 'R']) { const f = chan[c]; if (f.b) continue; const k = chan[c === 'L' ? 'R' : 'L']; if (k.b && (k.b.t / k.b.T < (Math.hypot(f.p.x - T.pos.x, f.p.z - T.pos.z) > .6 ? .3 : v < 2.2 ? 1 : .6))) continue;
      const e = lyTuong(dich, o.lech[c], v > .3 ? TG * .5 : 0).distanceTo(f.p) + Math.abs(gocGan(T.yaw + (o.yawChan?.[c] || 0) - f.yaw)) * .25; if (e > lon) { lon = e; hay = c; } }
    if (hay && lon > (o.nguong || .12)) { const f = chan[hay]; f.b = { t: 0, T: TG * (o.cham || 1), tu: f.p.clone(), den: lyTuong(V(), o.lech[hay], TG * 1.55), y0: f.yaw, y1: T.yaw + (o.yawChan?.[hay] || 0), cao: kep(.03 + lon * .12, .03, .14), chuc: kep(v * .25, .1, .6) }; }
  }
  return T;
}
const UP = new THREE.Vector3(0, 1, 0), F_TRUC = new THREE.Vector3(1, 0, 0);
