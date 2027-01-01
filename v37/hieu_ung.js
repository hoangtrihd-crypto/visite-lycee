// Hiệu ứng trên màn hình (anh LE 1/1/2027) : sương sớm, tia nắng xuyên tán cây, lóa quanh chỗ sáng.
// Mỗi cái bật tắt riêng (Cài đặt → Hiệu năng). Không cần nướng : tính lúc chơi, sau khi vẽ cảnh.
// Cảnh vẽ vào một ảnh tạm (cùng đường cong màu như màn hình), rồi một lượt ghép thêm sương, tia nắng, lóa.
import * as THREE from 'three';

const VS = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const mat = (fs, u) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false });

// tia nắng : từ mỗi điểm đi dần về phía mặt trời trên màn hình, đếm chỗ thấy trời (độ sâu xa nhất) => vệt sáng lọt qua kẽ lá, kẽ nhà
const FS_TIA = `varying vec2 vUv; uniform sampler2D tM, tD; uniform vec2 uS; uniform float uK, uAsp;
void main() { vec2 d = (uS - vUv) / 48.; vec2 p = vUv + d * fract(sin(dot(vUv, vec2(12.9898, 78.233))) * 43758.5453); float a = 0., w = 1.;
  for (int i = 0; i < 48; i++) { float z = texture2D(tD, p).x; vec3 c = texture2D(tM, p).rgb; float r = length((p - uS) * vec2(uAsp, 1.)); a += w * step(.9999999, z) * smoothstep(.55, .85, dot(c, vec3(.33))) * exp(-r * 2.2); w *= .965; p += d; }
  gl_FragColor = vec4(vec3(a / 48. * uK), 1.); }`;
// lóa : lấy chỗ rất sáng rồi làm nhòe
const FS_SANG = `varying vec2 vUv; uniform sampler2D tM; uniform vec2 uPx;
void main() { vec3 c = vec3(0.); for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) c += texture2D(tM, vUv + vec2(i, j) * uPx).rgb; c /= 9.;
  float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(.9, 1., l) * (1. - .7 * step(.99, l)), 1.); }`;
const FS_NHOE = `varying vec2 vUv; uniform sampler2D tM; uniform vec2 uPx;
void main() { vec3 c = texture2D(tM, vUv).rgb * .227; for (int i = 1; i <= 4; i++) { float w = i == 1 ? .195 : i == 2 ? .122 : i == 3 ? .054 : .016; c += (texture2D(tM, vUv + uPx * float(i)).rgb + texture2D(tM, vUv - uPx * float(i)).rgb) * w; } gl_FragColor = vec4(c, 1.); }`;
const FS_GHEP = `varying vec2 vUv; uniform sampler2D tM, tD, tT, tB1, tB2; uniform mat4 uPi, uCw; uniform vec3 uSd; uniform vec2 uS; uniform float uN, uF, uSuong, uTia, uLoa, uAsp, uThay;
void main() { vec3 c = texture2D(tM, vUv).rgb; float z = texture2D(tD, vUv).x;
  vec4 v = uPi * vec4(vUv * 2. - 1., z * 2. - 1., 1.); v /= v.w; vec3 dir = normalize(mat3(uCw) * v.xyz); float m = length(v.xyz) / 39.37;   // mét
  float g = max(0., dot(dir, uSd));
  if (uSuong > 0.) { float f = (1. - exp(-m / 140.)) * uSuong; if (z >= .9999999) f = uSuong * .35 * (1. - smoothstep(0., .25, dir.y));
    vec3 hc = mix(vec3(.78, .8, .82), vec3(1., .86, .62), pow(g, 6.)) * (.9 + .5 * pow(g, 12.)); c = mix(c, hc, clamp(f, 0., .85)); }
  if (uTia > 0.) c += texture2D(tT, vUv).rgb * vec3(1., .88, .66) * uTia;
  if (uLoa > 0.) { c += (texture2D(tB1, vUv).rgb * .25 + texture2D(tB2, vUv).rgb * .35) * uLoa;
    float r = length((vUv - uS) * vec2(uAsp, 1.)); c += vec3(1., .82, .55) * uThay * uLoa * (.35 * exp(-r * 9.) + .05 * exp(-r * 2.5)); }   // quầng quanh mặt trời
  gl_FragColor = vec4(c, 1.); }`;

export function taoHieuUng(renderer, lay) {   // lay() -> { suong, tia, loa, sun (Vector3 vị trí đĩa mặt trời, thế giới) }
  const RT = (w, h, sau) => { const t = new THREE.WebGLRenderTarget(w, h, { depthBuffer: !!sau, samples: 0 }); if (sau) { t.depthTexture = new THREE.DepthTexture(w, h); t.depthTexture.type = THREE.UnsignedIntType; } return t; };
  let W = 0, H = 0, rM, rT, rA, rB, rC, rD;
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), o = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), sc = new THREE.Scene(); sc.add(o); o.frustumCulled = false;
  const mT = mat(FS_TIA, { tM: { value: null }, tD: { value: null }, uS: { value: new THREE.Vector2() }, uK: { value: 0 }, uAsp: { value: 1 } });
  const mS = mat(FS_SANG, { tM: { value: null }, uPx: { value: new THREE.Vector2() } }), mN = mat(FS_NHOE, { tM: { value: null }, uPx: { value: new THREE.Vector2() } });
  const mG = mat(FS_GHEP, { tM: { value: null }, tD: { value: null }, tT: { value: null }, tB1: { value: null }, tB2: { value: null }, uPi: { value: new THREE.Matrix4() }, uCw: { value: new THREE.Matrix4() }, uSd: { value: new THREE.Vector3() }, uS: { value: new THREE.Vector2() },
    uN: { value: 1 }, uF: { value: 1 }, uSuong: { value: 0 }, uTia: { value: 0 }, uLoa: { value: 0 }, uAsp: { value: 1 }, uThay: { value: 0 } });
  const chay = (m, t) => { o.material = m; renderer.setRenderTarget(t); renderer.render(sc, cam); };
  const v = new THREE.Vector3(), sz = new THREE.Vector2(), goc = renderer.render.bind(renderer);
  const hu = {
    ms: 0,
    render(scene, camera) {
      const s = lay();
      if (!(s.suong || s.tia || s.loa) || renderer.xr.isPresenting || renderer.getRenderTarget()) return goc(scene, camera);
      const t0 = performance.now(); renderer.getDrawingBufferSize(sz);
      if (sz.x !== W || sz.y !== H) { W = sz.x; H = sz.y; [rM, rT, rA, rB, rC, rD].forEach(r => r?.dispose()); rM = RT(W, H, 1); rM.texture.type = THREE.HalfFloatType; rM.texture.colorSpace = THREE.SRGBColorSpace; rM.isXRRenderTarget = true;   // cờ này : three vẫn áp đường cong màu và sRGB như khi vẽ ra màn hình
        rT = RT(W >> 1, H >> 1); rA = RT(W >> 2, H >> 2); rB = RT(W >> 2, H >> 2); rC = RT(W >> 3, H >> 3); rD = RT(W >> 3, H >> 3); }
      renderer.setRenderTarget(rM); goc(scene, camera);
      v.copy(s.sun).project(camera); const truoc = v.z < 1 && v.z > -1, su = mG.uniforms.uS.value.set(v.x * .5 + .5, v.y * .5 + .5), asp = W / H, thay = truoc ? Math.max(0, 1 - Math.max(Math.abs(v.x), Math.abs(v.y)) / 1.6) : 0;
      if (s.tia && thay > 0) { Object.assign(mT.uniforms, {}); mT.uniforms.tM.value = rM.texture; mT.uniforms.tD.value = rM.depthTexture; mT.uniforms.uS.value.copy(su); mT.uniforms.uK.value = 3.2 * thay; mT.uniforms.uAsp.value = asp; chay(mT, rT); }
      if (s.loa) { mS.uniforms.tM.value = rM.texture; mS.uniforms.uPx.value.set(1 / W, 1 / H); chay(mS, rA);
        const nh = (a, b, x, y) => { mN.uniforms.tM.value = a.texture; mN.uniforms.uPx.value.set(x, y); chay(mN, b); };
        nh(rA, rB, 2 / W * 2, 0); nh(rB, rA, 0, 2 / H * 2); nh(rA, rC, 4 / W * 2, 0); nh(rC, rD, 0, 4 / H * 2); }
      const u = mG.uniforms; u.tM.value = rM.texture; u.tD.value = rM.depthTexture; u.tT.value = rT.texture; u.tB1.value = rA.texture; u.tB2.value = rD.texture;
      u.uPi.value.copy(camera.projectionMatrixInverse); u.uCw.value.copy(camera.matrixWorld); u.uSd.value.copy(s.sun).sub(camera.getWorldPosition(v)).normalize();
      u.uSuong.value = s.suong ? .75 : 0; u.uTia.value = s.tia && thay > 0 ? 1 : 0; u.uLoa.value = s.loa ? 1 : 0; u.uAsp.value = asp; u.uThay.value = thay;
      chay(mG, null); hu.ms = hu.ms * .9 + (performance.now() - t0) * .1;
    },
  };
  return hu;
}
