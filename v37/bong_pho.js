// Bóng nắng thật trên phố (thử ở phố Quang Trung) : mặt trời đứng yên lúc 7 giờ nên bản đồ bóng chỉ vẽ một lần khi tải xong ảnh, không tốn thêm hình nào mỗi khung.
// Nhìn từ mặt trời, trục ngang của tấm bóng xoay theo hướng phố : tấm dài và hẹp, 4 cm một điểm. Nhà, mái bạt, lan can, cây, cột điện, dây điện đều đổ bóng.
import * as THREE from 'three';
const TRUC = [[-12500, -10950], [-11234, -6542], [-10417, -3240], [-9487, 755], [-8992, 2510]], BEN = 950, CAO = 900;   // tim phố Quang Trung, nửa bề rộng cần bóng, chiều cao cần bóng (đơn vị map)
const U = { uBong: { value: null }, uBongM: { value: new THREE.Matrix4() }, uBongS: { value: new THREE.Vector3(0, 1, 0) }, uBongK: { value: 0 }, uBongP: { value: new THREE.Vector2(1e-4, 1e-3) } };
export function ganBong(m) {   // vật liệu của thành phố : chỗ khuất nắng mất phần nắng trực tiếp, phần còn lại ngả xanh trời (cùng hai số nen, nang của thanh_pho.js)
  const cu = m.onBeforeCompile, k = m.customProgramCacheKey;
  m.onBeforeCompile = (sh, r) => { cu?.call(m, sh, r); Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 uBongM; varying vec3 vBong; varying vec3 vBongW;')
      .replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 w = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nw = instanceMatrix * w;\n#endif\nw = modelMatrix * w; vBongW = w.xyz; vBong = (uBongM * w).xyz; }');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform highp sampler2DShadow uBong; uniform vec3 uBongS; uniform float uBongK; uniform vec2 uBongP; varying vec3 vBong; varying vec3 vBongW;')
      .replace('#include <opaque_fragment>', `if (uBongK > 0.) { vec3 bn = cross(dFdx(vBongW), dFdy(vBongW)); vec2 mep = min(vBong.xy, 1. - vBong.xy); float vao = smoothstep(0., .02, mep.x) * smoothstep(0., .05, mep.y) * step(vBong.z, 1.);
        if (vao > 0.) { float k = dot(normalize(bn), uBongS), nghieng = 1. - clamp(k, 0., 1.); if (k > .02) { float z = vBong.z - uBongP.x * (1. + 5. * nghieng * nghieng), s = 0.; vec2 d = uBongP.yy * vec2(1., POT);
          s += texture(uBong, vec3(vBong.xy, z)) * 2.; s += texture(uBong, vec3(vBong.xy + d * vec2(-.9, -.4), z)); s += texture(uBong, vec3(vBong.xy + d * vec2(.9, .4), z)); s += texture(uBong, vec3(vBong.xy + d * vec2(-.4, .9), z)); s += texture(uBong, vec3(vBong.xy + d * vec2(.4, -.9), z)); s /= 6.;
          vec3 nen = vec3(.5, .53, .58); outgoingLight *= mix(vec3(1.), mix(nen / (nen + vec3(.8, .7, .53) * k), vec3(1.16, 1.13, 1.06), s), vao * uBongK); } } }\n#include <opaque_fragment>`.replace('POT', 'uBongTi')).replace('uniform vec2 uBongP;', 'uniform vec2 uBongP; uniform float uBongTi;'); sh.uniforms.uBongTi = U.uBongTi; };
  m.customProgramCacheKey = () => k.call(m) + '_bong'; return m;
}
U.uBongTi = { value: 1 };
export function taoBong({ renderer, nhom, sunDir, bo, MOBILE }) {   // bo(m) : lưới không đổ bóng (mặt đất, nước)
  const L = new THREE.Vector3(sunDir[0], sunDir[2], -sunDir[1]).normalize(), a = TRUC[0], b = TRUC[TRUC.length - 1], doc = new THREE.Vector3(b[0] - a[0], 0, -(b[1] - a[1])).normalize();
  const X = doc.clone().addScaledVector(L, -doc.dot(L)).normalize(), Y = new THREE.Vector3().crossVectors(L, X), p = new THREE.Vector3(), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const [x, y] of TRUC) for (const s of [-BEN, BEN]) for (const h of [0, CAO]) { p.set(x + s * doc.z, h, -y - s * doc.x); const q = [p.dot(X), p.dot(Y), p.dot(L)]; q.forEach((v, i) => { lo[i] = Math.min(lo[i], v); hi[i] = Math.max(hi[i], v); }); }
  const w = hi[0] - lo[0], h = hi[1] - lo[1], S = Math.min(MOBILE ? 4096 : 8192, renderer.capabilities.maxTextureSize), T = Math.min(S, Math.ceil(S * h / w / 64) * 64), xa = 9000, sau = 400;   // nhà cao phía đông cách tới 230 m vẫn đổ bóng vào phố
  const cam = new THREE.OrthographicCamera(lo[0], hi[0], hi[1], lo[1], 0, hi[2] - lo[2] + xa + sau), M = new THREE.Matrix4().makeBasis(X, Y, L); M.setPosition(L.clone().multiplyScalar(hi[2] + xa)); cam.matrixAutoUpdate = false; cam.matrix.copy(M); cam.updateMatrixWorld(true); cam.updateProjectionMatrix();
  const rt = new THREE.WebGLRenderTarget(S, T, { depthBuffer: true, generateMipmaps: false }); rt.depthTexture = new THREE.DepthTexture(S, T, THREE.UnsignedIntType); rt.depthTexture.compareFunction = THREE.LessEqualCompare; rt.depthTexture.minFilter = rt.depthTexture.magFilter = THREE.LinearFilter;
  const kho = new Map(), canh = new THREE.Scene(); canh.matrixWorldAutoUpdate = false;
  const vat = m => { let v = kho.get(m); if (!v) { v = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, colorWrite: false }); if (m.alphaTest && m.map) { v.map = m.map; v.alphaTest = m.alphaTest; } kho.set(m, v); } return v; };
  function ve() {
    const d = [], anh = [], cu = renderer.getRenderTarget(), xr = renderer.xr.enabled, tu = renderer.autoClear;
    nhom.updateWorldMatrix(true, true); nhom.traverse(m => { if (m.isMesh) { d.push([m, m.material, m.visible]); m.visible = !m.name.startsWith('xe_') && !bo(m); m.material = vat(m.material); } });
    renderer.xr.enabled = false; renderer.setRenderTarget(rt); renderer.autoClear = true; const cha = nhom.parent, on = nhom.visible; nhom.visible = true; canh.children = [nhom]; renderer.render(canh, cam); canh.children = []; nhom.visible = on; nhom.parent = cha;
    renderer.setRenderTarget(cu); renderer.xr.enabled = xr; renderer.autoClear = tu; for (const [m, v, t] of d) { m.material = v; m.visible = t; }
    U.uBong.value = rt.depthTexture; U.uBongM.value.makeScale(.5, .5, .5).setPosition(.5, .5, .5).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse); U.uBongS.value.copy(L); U.uBongP.value.set(2.5 / (cam.far - cam.near), 1.3 / S); U.uBongTi.value = S / T;
  }
  let can = true; document.addEventListener('nha_hinh', () => { can = true; });
  return { rt, w, h, khung(bat) { if (bat && can) { can = false; ve(); } U.uBongK.value = bat && U.uBong.value ? 1 : 0; } };
}
