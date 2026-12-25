// Xe máy, xe đạp dựng trước nhà : mô hình Tripo (wave, lead làm từ hình cắt xe thật trên phố Quang Trung ; xe_ga, xe_dap từ chữ) (xe/*.glb, đơn vị mét, đất ở y = 0, đầu xe hướng +z).
// do_dac.js chỉ ghi chỗ đặt (moKhoi().xe = [{ k, p, q, r }] : loại, gốc xe, điểm 1 m phía trước, số ngẫu nhiên) ; ở đây đặt lặp bằng InstancedMesh.
// Mỗi loại hai lưới : gần (đủ chi tiết) và xa (ít tam giác), chọn lại khi người chơi đi được một đoạn.
import * as THREE from 'three';
import { GLTFLoader } from '../../lib/addons/GLTFLoader.js';
import { MeshoptDecoder } from '../../lib/addons/meshopt_decoder.module.js';
export const LOAI_XE = { xe_may: ['wave', 'lead', 'xe_ga', 'wave', 'xe_ga', 'lead', 'xe_ga', 'wave', 'xe_ga'], xe_dap: ['xe_dap'] };
// màu sơn thay cho phần đỏ của xe (null = giữ nguyên) ; lead đen sẵn nên không đổi
const SON = { wave: [null, '#23477f', '#25272b', '#8d9296', '#1f5a45'], xe_ga: [null, '#e4e5e2', '#26282c', '#2f5f9e', '#9aa0a4', '#6e2430', '#d8c9a8'] };
let KHO; const tai = () => KHO ||= (async () => {
  const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder); const o = {};
  await Promise.all([...new Set(Object.values(LOAI_XE).flat())].map(async t => { const { scene } = await L.loadAsync(new URL(`xe/${t}.glb`, import.meta.url).href); scene.updateMatrixWorld(true);
    const l = {}; scene.traverse(m => { if (m.isMesh) { const g = m.geometry.clone(); for (const a of ['position', 'normal']) { const o = g.attributes[a], f = new Float32Array(o.count * 3); for (let i = 0; i < o.count; i++) { f[i * 3] = o.getX(i); f[i * 3 + 1] = o.getY(i); f[i * 3 + 2] = o.getZ(i); } g.setAttribute(a, new THREE.BufferAttribute(f, 3)); } g.applyMatrix4(m.matrixWorld); l[/xa/.test(m.name) || /xa/.test(m.parent.name) ? 'xa' : 'gan'] = [g, m.material.map]; } }); o[t] = l; }));
  return o;
})();
let BONG; const bong = () => { if (!BONG) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 4, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,.62)'); g.addColorStop(.6, 'rgba(0,0,0,.34)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); BONG = new THREE.CanvasTexture(c); } return BONG; };
// màu theo hướng nắng, tính ngay trong hình (nền trời + nắng) : giống cách tô nhà, không cần đèn
const vatXe = (map, nang) => { const m = new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide }); m.toneMapped = false; m.onBeforeCompile = s => { s.uniforms.uNang = { value: new THREE.Vector3(...nang) };
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 uNang; varying float vSang;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvec3 nX = normal;\n#ifdef USE_INSTANCING\nnX = mat3(instanceMatrix) * nX;\n#endif\nnX = normalize(nX); vSang = .62 + .16 * nX.y + .62 * max(0., dot(nX, uNang));');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vSang;').replace('#include <map_fragment>', '#include <map_fragment>\n#ifdef USE_COLOR\nif (vColor.r >= 0.) { float gb = max(diffuseColor.g, diffuseColor.b), dX = smoothstep(.3, .6, (diffuseColor.r - gb) / max(diffuseColor.r, .004)) * smoothstep(.006, .016, diffuseColor.r); diffuseColor.rgb = mix(diffuseColor.rgb, vColor * (diffuseColor.r - gb) * 1.5 + gb, dX); }\n#endif\ndiffuseColor.rgb *= vSang;').replace('#include <color_fragment>', ''); }; m.customProgramCacheKey = () => 'xe_dung'; return m; };
// ds : chỗ đặt xe ; ti : số đơn vị cho một mét ; nang : hướng nắng ; GAN, XA (m) : đổi lưới, thôi vẽ
export async function veXe(ds, { ti = 1, nang = [.45, .6, .65], GAN = 14, XA = 90, sua = m => m } = {}) {
  const nhom = new THREE.Group(); nhom.name = 'xe_dung'; nhom.capNhat = () => {}; if (!ds.length) return nhom; const K = await tai();
  const X = ds.map(({ k, p, q, r }) => { const l = LOAI_XE[k], goc = Math.atan2(q[0] - p[0], q[2] - p[2]), t = l[Math.floor(r * l.length) % l.length], e = new THREE.Euler(0, goc, k === 'xe_may' ? .06 : .1); const S = SON[t], m0 = S && S[Math.floor((r * 7919.13 % 1) * S.length)]; return { t, mau: m0 ? new THREE.Color(m0).multiplyScalar(t === 'wave' ? 5 : 1) : new THREE.Color(-1, -1, -1), c: new THREE.Vector3(...p), m: new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(e.x, e.y, e.z, 'YXZ')), new THREE.Vector3(ti, ti, ti)), b: new THREE.Matrix4().compose(new THREE.Vector3(p[0], p[1] + .012 * ti, p[2]), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, goc, 0)), new THREE.Vector3(ti, ti, ti)) }; });
  const L = {}; for (const t of new Set(X.map(x => x.t))) { L[t] = {}; const so = X.filter(x => x.t === t).length; for (const c of ['gan', 'xa']) { const [g, h] = K[t][c] || K[t].gan, i = new THREE.InstancedMesh(g, sua(vatXe(h, nang)), so); i.count = 0; i.frustumCulled = false; i.name = `xe_${t}_${c}`; nhom.add(i); L[t][c] = i; } }
  const vB = sua(new THREE.MeshBasicMaterial({ map: bong(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })), B = new THREE.InstancedMesh(new THREE.PlaneGeometry(.95, 2.1).rotateX(-Math.PI / 2), vB, X.length); B.frustumCulled = false; B.name = 'bong_xe'; nhom.add(B);
  let cu = null; nhom.capNhat = p => { if (p && cu && cu.distanceTo(p) < 1.5 * ti) return; cu = p ? p.clone() : null; let b = 0; const n = {}; for (const x of X) { const d = p ? x.c.distanceTo(p) / ti : 0; if (d > XA) continue; const c = d < GAN ? 'gan' : 'xa', i = L[x.t][c]; n[i.name] ||= 0; if (SON[x.t]) i.setColorAt(n[i.name], x.mau); i.setMatrixAt(n[i.name]++, x.m); B.setMatrixAt(b++, x.b); }
    for (const t in L) for (const c in L[t]) { const i = L[t][c]; i.count = n[i.name] || 0; i.visible = i.count > 0; i.instanceMatrix.needsUpdate = true; if (i.instanceColor) i.instanceColor.needsUpdate = true; } B.count = b; B.visible = b > 0; B.instanceMatrix.needsUpdate = true; };
  nhom.capNhat(null); return nhom;
}
