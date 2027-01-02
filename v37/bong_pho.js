// Bóng nắng thật trên phố : mặt trời đứng yên nên bản đồ bóng không phải vẽ lại mỗi khung. Nhà, mái bạt, lan can, cây, cột điện, dây điện đều đổ bóng.
import * as THREE from 'three';
import { DEN_PHO } from './den_pho.js';
import { DU, UN, DU_DINH, DU_DAU, duGlsl, taoDu } from './nuong_du.js';   // ánh sáng nướng sẵn lúc 7 giờ

const BAN = 5400;   // nửa cạnh tấm bóng (137 m), đơn vị map
// Tấm rỗng 1 điểm : khi tắt « bóng » vẫn phải có một ảnh độ sâu thật ở đây, nếu không card đồ họa bỏ không vẽ cả thành phố (lỗi 26/12)
const RONG = new THREE.DepthTexture(1, 1, THREE.UnsignedIntType); RONG.compareFunction = THREE.LessEqualCompare; RONG.needsUpdate = true;
// Cài đặt → ánh sáng : trực tiếp, gián tiếp, độ sáng (cùng ba thanh với trường ; game.js applyFX đổi uFx)
let fx0 = {}; try { fx0 = JSON.parse(localStorage.getItem('lycee-fx') || '{}'); } catch {}
export const FX_PHO = new THREE.Vector3(fx0.direct ?? 1, fx0.indirect ?? 1, fx0.bright ?? 1); globalThis.__fxPho = FX_PHO;
const U = { uFx: { value: FX_PHO }, uBong: { value: RONG }, uBongM: { value: new THREE.Matrix4() }, uBongS: { value: new THREE.Vector3(0, 1, 0) }, uBongK: { value: 0 }, uBongP: { value: new THREE.Vector2(1e-4, 1e-3) } };
globalThis.__bongU = U;
// Vật có đèn thật (xe chạy, người lái : vật liệu Standard) : chỗ nhà, cây che nắng thì bỏ phần nắng trực tiếp, giữ ánh sáng trời (anh LE 2/1/2027 : người sáng rực dưới tán cây)
export function ganSang(m) {
  if (!m || m.userData.sang || !(m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial)) return m; m.userData.sang = 1;
  const cu = m.onBeforeCompile, k = m.customProgramCacheKey;
  m.onBeforeCompile = (sh, r) => { cu?.call(m, sh, r); for (const n of ['uBong', 'uBongM', 'uBongK', 'uBongP']) sh.uniforms[n] = U[n];
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 uBongM; varying vec3 vBongS;')
      .replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 w = vec4(transformed, 1.);\n#ifdef USE_BATCHING\nw = batchingMatrix * w;\n#endif\n#ifdef USE_INSTANCING\nw = instanceMatrix * w;\n#endif\nvBongS = (uBongM * (modelMatrix * w)).xyz; }');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform highp sampler2DShadow uBong; uniform float uBongK; uniform vec2 uBongP; varying vec3 vBongS;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      if (uBongK > 0. && all(greaterThan(vBongS, vec3(0.))) && all(lessThan(vBongS, vec3(1.)))) { float z = vBongS.z - uBongP.x * 4., s = 0.; vec2 d = uBongP.yy * 2.;
        s += texture(uBong, vec3(vBongS.xy, z)) * 2.; s += texture(uBong, vec3(vBongS.xy + d * vec2(-.9, -.4), z)); s += texture(uBong, vec3(vBongS.xy + d * vec2(.9, .4), z)); s += texture(uBong, vec3(vBongS.xy + d * vec2(-.4, .9), z)); s += texture(uBong, vec3(vBongS.xy + d * vec2(.4, -.9), z));
        s = mix(1., s / 6., uBongK); reflectedLight.directDiffuse *= s; reflectedLight.directSpecular *= s; }`); };
  m.customProgramCacheKey = () => (k ? k.call(m) : '') + '_sang'; m.needsUpdate = true; return m;
}
   // xe.js : bóng xe không đổ vào chỗ đã râm
export function ganBong(m) {   // vật liệu của thành phố : chỗ khuất nắng mất phần nắng trực tiếp, phần còn lại ngả xanh trời (cùng hai số nen, nang của thanh_pho.js)
  const cu = m.onBeforeCompile, k = m.customProgramCacheKey;
  m.onBeforeCompile = (sh, r) => { cu?.call(m, sh, r); Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 uBongM; varying vec3 vBong; varying vec3 vBongW;')
      .replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 w = vec4(transformed, 1.);\n#ifdef USE_BATCHING\nw = batchingMatrix * w;\n#endif\n#ifdef USE_INSTANCING\nw = instanceMatrix * w;\n#endif\nw = modelMatrix * w; vBongW = w.xyz; vBong = (uBongM * w).xyz; }');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform highp sampler2DShadow uBong; uniform vec3 uBongS; uniform float uBongK; uniform vec2 uBongP; uniform vec3 uFx; varying vec3 vBong; varying vec3 vBongW;')
      .replace('#include <opaque_fragment>', `float fxS = 1.; if (uBongK > 0.) { vec3 bn = cross(dFdx(vBongW), dFdy(vBongW)); float vao = smoothstep(1., .72, length(vBong.xy * 2. - 1.)) * step(vBong.z, 1.);
        if (vao > 0.) { float k = dot(normalize(bn), uBongS), nghieng = 1. - clamp(k, 0., 1.); if (k > .02) { float z = vBong.z - uBongP.x * (1. + 5. * nghieng * nghieng), s = 0.; vec2 d = uBongP.yy;
          s += texture(uBong, vec3(vBong.xy, z)) * 2.; s += texture(uBong, vec3(vBong.xy + d * vec2(-.9, -.4), z)); s += texture(uBong, vec3(vBong.xy + d * vec2(.9, .4), z)); s += texture(uBong, vec3(vBong.xy + d * vec2(-.4, .9), z)); s += texture(uBong, vec3(vBong.xy + d * vec2(.4, -.9), z)); s /= 6.; fxS = mix(1., s, vao);
          vec3 nen = vec3(.5, .53, .58); outgoingLight *= mix(vec3(1.), mix(nen / (nen + vec3(.8, .7, .53) * k), vec3(1.16, 1.13, 1.06), s), vao * uBongK); } } }
      { vec3 fxn = normalize(cross(dFdx(vBongW), dFdy(vBongW))), fxN = vec3(.5, .53, .58), fxG = vec3(.8, .7, .53) * max(0., dot(fxn, uBongS)) * uBongK * fxS; outgoingLight *= (fxN * uFx.y + fxG * uFx.x) / (fxN + fxG) * uFx.z; }   /* ba thanh Cài đặt */\n#include <opaque_fragment>`);
    if (DU) { Object.assign(sh.uniforms, UN); sh.vertexShader = DU_DINH(sh.vertexShader); sh.fragmentShader = sh.fragmentShader.replace('uniform highp sampler2DShadow uBong;', DU_DAU + ' uniform highp sampler2DShadow uBong;').replace('if (uBongK > 0.) {', 'vec3 og = outgoingLight; float mNang = 0., mVao = 0.;\nif (uBongK > 0.) {').replace('s /= 6.;', 's /= 6.; mNang = s;').replace('if (vao > 0.) {', 'mVao = vao * uBongK; if (vao > 0.) {').replace('#include <opaque_fragment>', duGlsl(m.alphaTest > .29 && m.alphaTest < .36) + '\n#include <opaque_fragment>'); } };
  m.customProgramCacheKey = () => k.call(m) + '_bong'; return m;
}
// Tấm bóng đi theo người chơi : chỉ vẽ lại khi đã đi khỏi tâm 25 m hoặc khi ảnh vừa tải xong. Tâm luôn nhảy theo đúng một điểm của tấm bóng nên mép bóng không rung.
export function taoBong({ renderer, nhom, sunDir, bo, camPos, MOBILE }) { const nuong = DU ? taoDu(renderer, nhom) : null;   // bo(m) : lưới không đổ bóng (mặt đất, nước)
  const L = new THREE.Vector3(sunDir[0], sunDir[2], -sunDir[1]).normalize(), X = new THREE.Vector3(0, 1, 0).cross(L).normalize(), Y = new THREE.Vector3().crossVectors(L, X);
  const S = Math.min(MOBILE ? 2048 : 4096, renderer.capabilities.maxTextureSize), XA = 7000, D = XA * 2 + BAN * 2, vuong = 2 * BAN / S;   // nhà cao cách tới 180 m vẫn đổ bóng vào
  const cam = new THREE.OrthographicCamera(-BAN, BAN, BAN, -BAN, 0, D), M = new THREE.Matrix4(), tam = new THREE.Vector3(1e9, 0, 0), dat = new THREE.Vector3(); cam.matrixAutoUpdate = false;
  const rt = new THREE.WebGLRenderTarget(S, S, { depthBuffer: true, generateMipmaps: false }); rt.depthTexture = new THREE.DepthTexture(S, S, THREE.UnsignedIntType); rt.depthTexture.compareFunction = THREE.LessEqualCompare; rt.depthTexture.minFilter = rt.depthTexture.magFilter = THREE.LinearFilter;
  U.uBongP.value.set(2.5 / D, 1.3 / S);
  const kho = new Map(), canh = new THREE.Scene(); canh.matrixWorldAutoUpdate = false; canh.children = [nhom]; let ds = null;
  const vat = m => { let v = kho.get(m); if (!v) { v = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, colorWrite: false }); if (m.alphaTest && m.map) { v.map = m.map; v.alphaTest = m.alphaTest; } kho.set(m, v); } return v; };
  // vẽ dần : tấm mới vẽ vào rt2 qua PHAN khung (mỗi khung một phần các lưới), xong mới đổi với tấm đang dùng → không còn một khung chậm hẳn mỗi 25 m
  const PHAN = 4, rt2 = rt.clone(); rt2.depthTexture = rt.depthTexture.clone(); let ve2 = -1, dsSet = null; const M2 = new THREE.Matrix4(); let rtDung = rt, rtVe = rt2;
  function batDau() {
    if (!ds) { ds = []; nhom.updateWorldMatrix(true, true); nhom.traverse(m => { if (m.isMesh && !m.name.startsWith('xe_') && !bo(m)) ds.push(m); }); dsSet = null; }
    tam.copy(dat); const u = Math.round(tam.dot(X) / vuong) * vuong, v = Math.round(tam.dot(Y) / vuong) * vuong, c = X.clone().multiplyScalar(u).addScaledVector(Y, v).addScaledVector(L, tam.dot(L) + D / 2);
    M.makeBasis(X, Y, L).setPosition(c); cam.matrix.copy(M); cam.updateMatrixWorld(true); ve2 = 0;
  }
  function veTiep() {
    const phan = new Set(); for (let i = ve2; i < ds.length; i += PHAN) phan.add(ds[i]);
    const cu = [], rtCu = renderer.getRenderTarget(), xr = renderer.xr.enabled, tu = renderer.autoClear, on = nhom.visible;
    nhom.traverse(m => { if (!m.isMesh) return; cu.push(m, m.material, m.visible); m.visible = phan.has(m); if (m.visible) m.material = vat(m.material); });
    renderer.xr.enabled = false; nhom.visible = true; renderer.setRenderTarget(rtVe); renderer.autoClear = false; if (ve2 === 0) renderer.clear(); renderer.render(canh, cam);
    renderer.setRenderTarget(rtCu); renderer.xr.enabled = xr; renderer.autoClear = tu; nhom.visible = on; for (let i = 0; i < cu.length; i += 3) { cu[i].material = cu[i + 1]; cu[i].visible = cu[i + 2]; }
    if (++ve2 < PHAN) return; ve2 = -1;
    [rtDung, rtVe] = [rtVe, rtDung]; U.uBong.value = rtDung.depthTexture; U.uBongM.value.makeScale(.5, .5, .5).setPosition(.5, .5, .5).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse); U.uBongS.value.copy(L);
  }
  let can = true; document.addEventListener('nha_hinh', () => { can = true; });
  return { get rt() { return rtDung; }, moi() { ds = null; can = true; ve2 = -1; }, khung(bat, nhin) { nuong?.khung(camPos, DEN_PHO.dem); if (bat && nhin) { dat.set(camPos.x, 0, camPos.z); if (ve2 >= 0) veTiep(); else if (can || dat.distanceTo(tam) > 1000) { can = false; batDau(); veTiep(); } } U.uBongK.value = bat && U.uBong.value !== RONG ? 1 - DEN_PHO.dem : 0; } };
}
