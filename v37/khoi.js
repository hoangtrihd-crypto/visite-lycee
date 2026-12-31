// v36 (anh LE) : khói sân khấu (là là mặt sàn, phun cột) và khói pháo hoa trôi trên hồ. Hai lựa chọn riêng trong bảng Ca nhạc.
// Một lần vẽ : mỗi cụm khói là một tấm ảnh mờ luôn quay về mắt ; chỗ, cỡ, màu, độ đậm tính bằng JS. Khói không tự sáng : nó nhận màu đèn sân khấu hoặc màu pháo vừa nổ.
import * as THREE from 'three';
import { DEN, SO_DEN } from './khan_gia.js';

const LA = 30, COT = [[-332, 446], [-332, 566], [-332, 944], [-332, 1054]], MOI = 8, XA = 45;   // LA : cụm khói thấp ; COT : vòi phun (x, y) ; MOI : cụm mỗi vòi ; XA : cụm khói pháo
export const KIEU_KHOI = { tat: 'tắt', san: 'là là mặt sàn', cot: 'phun cột', ca: 'cả hai' };
const hat = n => { const v = Math.sin(n * 91.345) * 47453.5453; return v - Math.floor(v); };

function anhKhoi() {   // bốn dáng khói : nhiều đốm mờ chồng lên nhau, mép tan dần
  const S = 128, cv = document.createElement('canvas'); cv.width = cv.height = S * 2; const q = cv.getContext('2d');
  for (let o = 0; o < 4; o++) for (let i = 0; i < 60; i++) { const a = hat(o * 97 + i) * 6.283, d = Math.sqrt(hat(o * 53 + i * 3.1)) * 27, r = Math.min(44 - d, 9 + hat(o * 31 + i * 7.7) * 15), x = S * (o % 2 + .5) + Math.cos(a) * d, y = S * ((o >> 1) + .5) + Math.sin(a) * d, g = q.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,.2)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.fillRect(x - r, y - r, r * 2, r * 2); }
  const t = new THREE.CanvasTexture(cv); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
}

export function taoKhoi({ scene, H2T, nhe = false }) {
  const nX = nhe ? 20 : XA, nL = nhe ? 16 : LA, N = nX + nL + COT.length * MOI, g = new THREE.InstancedBufferGeometry(), iP = new Float32Array(N * 4), iC = new Float32Array(N * 4), iR = new Float32Array(N * 4), U = { map: { value: anhKhoi() } };
  g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  for (const [t, a] of [['iP', iP], ['iC', iC], ['iR', iR]]) g.setAttribute(t, new THREE.InstancedBufferAttribute(a, 4).setUsage(THREE.DynamicDrawUsage)); g.instanceCount = N;
  // iP : tâm, bề rộng ; iC : màu, độ đậm ; iR : góc xoay, dáng, độ cao mặt sàn (khói tan ở sát sàn, không bị cắt ngang), dẹt
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: U,
    vertexShader: `attribute vec4 iP, iC, iR; varying vec2 vU; varying vec4 vC; varying float vH; void main() { float c = cos(iR.x), s = sin(iR.x); vec2 p = position.xy * step(.004, iC.a), q = p * iP.w * vec2(1.0, iR.w); vec4 v = viewMatrix * vec4(iP.xyz, 1.0); float gan = smoothstep(40.0, 200.0, -v.z); v.xy += q;
      vec2 r = mat2(c, s, -s, c) * position.xy * .7; vU = (r + .5 + vec2(mod(iR.y, 2.0), floor(iR.y * .5))) * .5; vC = vec4(iC.rgb, iC.a * gan); vH = iP.y + (transpose(mat3(viewMatrix)) * vec3(q, 0.0)).y - iR.z; gl_Position = projectionMatrix * v; }`,
    fragmentShader: 'uniform sampler2D map; varying vec2 vU; varying vec4 vC; varying float vH; void main() { float a = texture2D(map, vU).a * vC.a * smoothstep(-1.0, 16.0, vH); gl_FragColor = vec4(vC.rgb * a, a); }' }));
  m.name = 'khoi'; m.frustumCulled = false; m.renderOrder = 1.8; m.visible = false; scene.add(m);
  const v = new THREE.Vector3(), d = new THREE.Vector3(), c = new THREE.Color(), xa = Array(nX).fill(null); let oX = 0, tg = 0, kS = 0, kC = 0, gio = 1;
  // màu đèn sân khấu rọi vào điểm v
  function den(v, k) { c.setRGB(.085, .08, .12); for (let i = 0; i < SO_DEN; i++) { d.subVectors(v, DEN.uSkP.value[i]).normalize(); const a = d.dot(DEN.uSkH.value[i]), s = .06 + .94 * Math.min(1, Math.max(0, (a - .9) / .08)), L = DEN.uSkM.value[i]; c.r += L.r * s * .13; c.g += L.g * s * .13; c.b += L.b * s * .13; } return c.multiplyScalar(k); }
  const ghi = (i, x, y, z, w, r, g_, b, a, xoay, dang, san, det) => { iP.set([x, y, z, w], i * 4); iC.set([Math.min(1, r), Math.min(1, g_), Math.min(1, b), a], i * 4); iR.set([xoay, dang, san, det], i * 4); };
  return {
    m,
    // một quả pháo vừa nổ : để lại mấy cụm khói
    no(q) { if (!m.visible && !this.phao) return; if (!this.phao || /^(phun|nam|hoaSen|buom|matCuoi|logo)$/.test(q.ten)) return; const n = q.R > 1500 && !nhe ? 3 : 2; for (let j = 0; j < n; j++) { const h = hat(oX * 3.7 + tg), e = hat(oX * 9.1 + tg + 2); xa[oX] = { x: q.x + (h - .5) * q.R * .5, y: q.y + (j - (n - 1) / 2) * q.R * .55, z: q.z + (e - .5) * q.R * .5, R: q.R * (.95 + .5 * h), t: 0, song: 11 + 6 * e, c: new THREE.Color().setHSL(...q.a), h }; oX = (oX + 1) % nX; } },
    phao: false,
    mong: 1,   // độ đậm của khói pháo hoa : mỏng hẳn khi màn hình ở xa trên trời, để nhìn rõ video (anh LE)
    // muc : 'tat' | 'san' | 'cot' | 'ca' ; loe : ánh pháo đang nổ ; k : độ tối của trời
    image(dt, nhip, muc, phao, loe, k) {
      this.phao = phao; tg += dt; kS += ((muc === 'san' || muc === 'ca' ? 1 : 0) - kS) * Math.min(1, dt * .8); kC = muc === 'cot' || muc === 'ca' ? 1 : 0; const coXa = xa.some(Boolean); m.visible = k > .05 && (kS > .01 || kC > 0 || coXa); if (!m.visible) return;
      for (let i = 0; i < nX; i++) { const p = xa[i]; if (!p) { iC[i * 4 + 3] = 0; continue; } p.t += dt; if (p.t > p.song) { xa[i] = null; iC[i * 4 + 3] = 0; continue; }
        const u = p.t / p.song, e = 1 - Math.exp(-p.t * 1.1), s = Math.exp(-p.t * .7) * .6, a = Math.min(1, p.t * 1.6) * (1 - u) ** 1.2 * .8 * k * this.mong; H2T(p.x, p.y + p.t * 85 * gio, p.z - p.t * 26, 0).toArray(iP, i * 4);
        ghi(i, iP[i * 4], iP[i * 4 + 1], iP[i * 4 + 2], p.R * (.55 + .6 * e + .5 * u), .29 + p.c.r * s + loe.r * .3, .26 + p.c.g * s + loe.g * .3, .33 + p.c.b * s + loe.b * .3, a, p.h * 6 + p.t * .03, i % 4, -1e5, .8); }
      for (let j = 0; j < nL; j++) {   // khói thấp : trôi chậm từ trong ra mép sân khấu rồi tràn xuống sân
        const i = nX + j, h = hat(j + 1), e = hat(j * 2.3 + 5), u = (tg * (.035 + .02 * e) + h) % 1, x = -105 - u * 330, y = 415 + ((j + .5) / nL) * 690 + 40 * Math.sin(tg * .13 + j), san = x > -345 ? 40 : 22, w = 150 + 80 * e + 60 * u; H2T(x, y, (x > -345 ? 40 : Math.max(22, 40 + (x + 345) * .45)) + 16).toArray(iP, i * 4); v.fromArray(iP, i * 4); den(v, k);
        ghi(i, v.x, v.y, v.z, w, c.r, c.g, c.b, Math.sin(u * Math.PI) ** .7 * .5 * kS * k, h * 6 + tg * (.05 * (j % 2 ? 1 : -1)), j % 4, san, .42); }
      // phun cột : cuối mỗi màn 16 nhịp, và nhịp thứ 8 thì hai vòi ngoài phun nhẹ
      const nh = ((nhip % 16) + 16) % 16;
      COT.forEach(([x, y], n) => { const ngoai = n === 0 || n === 3, b0 = ngoai ? Math.min(nh, (nh + 8) % 16) : nh, giay = b0 / 1.9; for (let j = 0; j < MOI; j++) { const i = nX + nL + n * MOI + j, a = giay - j * .07, lon = ngoai || nh < 8 ? 1 : .6; if (!kC || a <= 0 || a > 3) { iC[i * 4 + 3] = 0; continue; }
        const e = 1 - Math.exp(-a * 3.2), z = 44 + e * (205 - j * 25) * lon, w = 16 + (52 - j * 3) * e + a * 20; H2T(x - a * 5 + 6 * Math.sin(j * 9), y + 9 * Math.sin(j * 5 + n) * e, z).toArray(iP, i * 4); v.fromArray(iP, i * 4); den(v, k); const s = .5 * Math.exp(-a * 1.1); ghi(i, v.x, v.y, v.z, w, c.r + s, c.g + s, c.b + s, Math.min(1, a * 12) * (1 - a / 3) ** 1.2 * k, j * 2 + a, j % 4, 40, 1.1); } });
      for (const t of ['iP', 'iC', 'iR']) g.attributes[t].needsUpdate = true;
    },
  };
}
