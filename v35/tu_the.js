// v30 : đặt tư thế cho nhân vật (perso.js) : quay từng xương cho đốt con chỉ về một hướng.
// Hướng viết trong hệ của nhân vật : T(trước, lên, trái).
import * as THREE from 'three';
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion();
export const T = (f, h, l) => new THREE.Vector3(f, h, -l);
export const xuong = objet => { const os = {}; objet.traverse(o => { if (o.isBone) os[o.name] = o; }); return os; };
// quay « os » cho « enfant » nằm về hướng dir (hệ của objet) ; w = mức trộn
export function chi(objet, os, enfant, dir, w = 1) {
  if (!os || !enfant || w <= 0) return;
  os.getWorldPosition(_a); enfant.getWorldPosition(_b);
  _b.sub(_a).normalize(); _c.copy(dir).normalize().applyQuaternion(objet.getWorldQuaternion(_q3));
  _q.setFromUnitVectors(_b, _c); os.getWorldQuaternion(_q2); os.parent.getWorldQuaternion(_q3);
  os.quaternion.slerp(_q3.invert().multiply(_q.multiply(_q2)), Math.min(1, w)); os.updateMatrixWorld(true);
}
export function xoayOs(objet, os, truc, goc) {   // quay quanh một trục của nhân vật
  if (!os) return;
  _c.copy(truc).applyQuaternion(objet.getWorldQuaternion(_q3)).normalize();
  _q.setFromAxisAngle(_c, goc); os.getWorldQuaternion(_q2); os.parent.getWorldQuaternion(_q3);
  os.quaternion.copy(_q3.invert().multiply(_q.multiply(_q2))); os.updateMatrixWorld(true);
}
export const TRAI = T(0, 0, 1), LEN = T(0, 1, 0);
// tay : c = 'L' | 'R' ; hướng bắp tay và cẳng tay (thành phần « trái » tự đổi dấu theo bên)
export function tay(objet, os, c, bap, cang, w = 1) {
  const s = c === 'L' ? 1 : -1, d = v => T(v[0], v[1], v[2] * s);
  chi(objet, os[c + '_Upperarm'], os[c + '_Forearm'], d(bap), w); chi(objet, os[c + '_Forearm'], os[c + '_Hand'], d(cang), w);
}
// ngồi trên ghế đẩu : trả về độ cao phải hạ hông xuống
export function ngoi(objet, os, { nu = false, ghe = 0.3 } = {}) {
  xoayOs(objet, os.Waist, TRAI, nu ? 0.08 : 0.2); xoayOs(objet, os.Spine01, TRAI, nu ? 0.04 : 0.1); xoayOs(objet, os.Head, TRAI, nu ? -0.42 : -0.3);
  for (const [c, s] of [['L', 1], ['R', -1]]) {
    chi(objet, os[c + '_Thigh'], os[c + '_Calf'], nu ? T(1, 0.02, 0.05 * s) : T(1, 0.06, 0.38 * s));
    chi(objet, os[c + '_Calf'], os[c + '_Foot'], nu ? T(0.05, -1, 0) : T(-0.05, -1, 0.04 * s));
    chi(objet, os[c + '_Foot'], os[c + '_ToeBase'], T(1, -0.2, 0.15 * s));
  }
}
