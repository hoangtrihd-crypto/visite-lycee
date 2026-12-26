// v30 (anh LE) : khán giả ngồi xem ở sân, thật nhẹ.
//   gần (< 4 m)    : người 3D ~1 700 tam giác ;  vừa (< 8 m) : ~1 000 tam giác ;
//   xa             : mỗi người là 2 tam giác, dán ảnh của chính người 3D đó, chụp sẵn lúc bắt đầu (8 hướng × 4 tư thế).
// Vỗ tay, giơ tay, đung đưa đều tính trong shader : máy tính không phải động tới từng người.
// Người (4 tư thế nướng sẵn) : outils/khan_gia/nuong.cjs → khan_gia/nguoi.bin, nguoi.jpg
import * as THREE from 'three';

const M = 39.37, HUONG = 8, TU = 4, OW = 96, OH = 192, RONG = 0.95, CAO = 1.9;
// đèn sân khấu dùng chung cho bản đồ (lmMaterial trong game.js), khán giả và ảnh khán giả
export const SO_DEN = 6;
export const DEN = {
  uSk: { value: 0 }, uSkP: { value: Array.from({ length: SO_DEN }, () => new THREE.Vector3()) }, uSkH: { value: Array.from({ length: SO_DEN }, () => new THREE.Vector3(0, -1, 0)) },
  uSkM: { value: Array.from({ length: SO_DEN }, () => new THREE.Color(0, 0, 0)) }, uSkG: { value: new Array(SO_DEN).fill(0.95) }, uSkT: { value: new THREE.Color(1, 1, 1) },
};
export const DEN_GLSL = `uniform float uSk; uniform vec3 uSkP[${SO_DEN}], uSkH[${SO_DEN}], uSkM[${SO_DEN}]; uniform float uSkG[${SO_DEN}]; uniform vec3 uSkT;
vec3 denSK(vec3 p, vec3 n) {
  vec3 s = vec3(0.0);
  for (int i = 0; i < ${SO_DEN}; i++) {
    vec3 d = p - uSkP[i]; float l = length(d); d /= l;
    float c = smoothstep(uSkG[i], mix(uSkG[i], 1.0, 0.45), dot(d, uSkH[i]));
    s += uSkM[i] * c * (0.25 + 0.75 * max(0.0, dot(n, -d))) / (1.0 + l * l * 2.5e-6);
  }
  return s; }
`;
const AO = [[0xffffff, 74], [0xf4f7ff, 10], [0xbcd6f2, 7], [0x8fb4e0, 3], [0xf3e6b0, 3], [0xe8a27a, 1], [0x3b3f4a, 1], [0xd9b3c8, 1]];

// ---------- gậy phát sáng và đèn flash điện thoại trong tay khán giả (sân, hành lang, thềm) : 1 lần vẽ ----------
// U : cần uT, uNhip ; dung : khán giả đứng (hành lang, thềm) hay ngồi (sân). Cao thấp, dài ngắn, nhịp vẫy khác nhau từng người.
export function taoDenTay(U, max, dung) {
  const g = new THREE.InstancedBufferGeometry(), uGay = { value: 0 }; g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  for (const a of ['iV', 'iM']) g.setAttribute(a, new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4)); g.instanceCount = 0;
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uT: U.uT, uNhip: U.uNhip, uGay },
    vertexShader: `uniform float uT, uNhip, uGay; attribute vec4 iV, iM; varying vec2 vP; varying vec3 vC; varying float vK, vS, vT;
      float hat(float n) { return fract(sin(n * 91.345) * 47453.5453); }
      void main() { float s = iM.w, h = hat(s * 5.0 + 1.0), h2 = hat(s * 11.0 + 2.0), h3 = hat(s * 3.0 + 7.0), dt = step(.62, hat(s * 29.0)), y = floor(iV.w) * .01;
        float g = sin(uT * uNhip * 3.14159 + iV.x * .012 + h * 2.2) * (.32 + .3 * h2) + (h3 - .5) * .35; vec3 c = cameraPosition - iV.xyz; float xa = length(c); c.y = 0.0; vec3 v = normalize(c), r = vec3(v.z, 0.0, -v.x), f = vec3(cos(y), 0.0, -sin(y));
        float cao = ${dung ? 'mix(1.08, 1.62, h2 * h2 * .6 + h * .4)' : 'mix(.62, 1.12, h2 * .75 + h * h * .25)'}; vec2 q = position.xy; vC = vec3(0.0); vS = 0.0; vT = 1.0;
        if (dt < .5) { q *= vec2(.15, mix(.24, .4, h3)); q = mat2(cos(g), -sin(g), sin(g), cos(g)) * q; q.x += .16 + g * .13; q.y += cao; vK = 0.0; float m = fract(s * 17.0); vC = m < .3 ? vec3(.1, 1.0, .5) : m < .55 ? vec3(1.0, .2, .6) : m < .8 ? vec3(.2, .5, 1.0) : vec3(1.0, .8, .15); }
        else { float t = dot(v, f); vS = smoothstep(-.1, .35, t); float co = mix(.075, .62 + .12 * sin(uT * 3.0 + s * 80.0), vS); vT = co / .075; q = (q - vec2(0.0, .5)) * vec2(mix(.55, 1.0, vS), 1.0) * co * (1.0 + xa * .00035); if (vS < .5) q = mat2(cos(g), -sin(g), sin(g), cos(g)) * q; q.x += .14 + g * .16; q.y += cao + ${dung ? '.12' : '.2'}; vK = 1.0; vC = mix(vec3(.28, .4, .62), vec3(.93, .96, 1.0), vS); }   // vS = 1 : nhìn thấy đèn flash ; 0 : chỉ thấy màn hình điện thoại
        vec3 w = iV.xyz + (r * q.x + vec3(0.0, q.y, 0.0) + v * ${dung ? '.1 + f * .3' : '.1'}) * ${M.toFixed(2)}; vP = vec2(position.x * 2.0, position.y * 2.0 - 1.0); vC *= uGay * smoothstep(25.0, 90.0, xa); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`,
    fragmentShader: `varying vec2 vP; varying vec3 vC; varying float vK, vS, vT; void main() { vec3 c;
        if (vK < .5) { float a = smoothstep(1.0, .75, abs(vP.y)), l = exp(-vP.x * vP.x * 40.0) * 1.3 + exp(-vP.x * vP.x * 6.0) * .35 - .02; c = (vC + exp(-vP.x * vP.x * 60.0) * .5 * length(vC)) * max(0.0, l) * a; }
        else { float d = dot(vP, vP), o = step(max(abs(vP.x), abs(vP.y)) * vT, .8), sao = exp(-abs(vP.x) * 26.0 - abs(vP.y) * 3.2) + exp(-abs(vP.y) * 26.0 - abs(vP.x) * 3.2); c = vC * mix(o, (exp(-d * 60.0) * 2.2 + exp(-d * 7.0) * .38 + sao * .55) * smoothstep(1.0, .5, d), vS); }
        gl_FragColor = vec4(c, 1.0); }` }));
  mesh.frustumCulled = false; mesh.renderOrder = 3; mesh.visible = false;
  return { mesh, uGay, xep(ds) { let n = 0; for (const x of ds) if ((x.m[3] * 53) % 1 < .72 && n < max) { g.attributes.iV.array.set(x.v, n * 4); g.attributes.iM.array.set(x.m, n * 4); n++; } g.instanceCount = n; g.attributes.iV.needsUpdate = g.attributes.iM.needsUpdate = true; } };
}

export async function taoKhanGia({ renderer, scene, patch, goc = new URL('./khan_gia/', import.meta.url).href, nhe = false }) {
  const [b, tex] = await Promise.all([fetch(goc + 'nguoi.bin').then(r => { if (!r.ok) throw new Error('nguoi.bin ' + r.status); return r.arrayBuffer(); }), new THREE.TextureLoader().loadAsync(goc + 'nguoi.jpg')]);
  tex.flipY = false; tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const lt = new Uint32Array(b, 0, 1)[0], T = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, lt))), O = 4 + lt;
  const nhom = new THREE.Group(); nhom.visible = false; scene.add(nhom);
  const U = { uT: { value: 0 }, uVo: { value: 0 }, uGio: { value: 0 }, uLac: { value: 0 }, uNhip: { value: 2 }, uTroi: { value: new THREE.Color(0.2, 0.2, 0.3) }, uHat: { value: new THREE.Color(0, 0, 0) }, uGocSk: { value: new THREE.Vector3() }, map: { value: tex }, ...DEN };

  // ---------- hình người ----------
  const geoNguoi = (k, m) => {
    const c = T.kieu[k].muc[m], g = new THREE.InstancedBufferGeometry();
    c.pos.forEach((o, i) => g.setAttribute(i ? 'p' + i : 'position', new THREE.BufferAttribute(new Int16Array(b, O + o, c.n * 4), 4)));
    g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(b, O + c.nor, c.n * 4), 4, true));
    g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(b, O + c.uv, c.n * 2), 2, true));
    g.setAttribute('ao', new THREE.BufferAttribute(new Uint8Array(b, O + c.ao, c.n), 1));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(b, O + c.idx, c.i), 1)); return g;
  };
  const MAX = 700, TOI_DA = nhe ? [6, 16] : [20, 50];   // điện thoại : ít người 3D hơn
  const themTung = (g, max) => { g.setAttribute('iV', new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4)); g.setAttribute('iM', new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4)); for (const a of ['iV', 'iM']) g.attributes[a].setUsage(THREE.DynamicDrawUsage); g.instanceCount = 0; return g; };
  const DONG = `uniform float uT, uVo, uGio, uLac, uNhip; attribute vec4 iV, iM;
    float hat(float n) { return fract(sin(n * 91.345) * 47453.5453); }
    // x = mức vỗ tay, y = hai tay khép (0..1), z = giơ tay, w = nghiêng người
    vec4 dong(float s) { float a = smoothstep(s - .08, s + .02, uVo), h = hat(s * 7.0 + 3.0), g = smoothstep(h - .05, h + .05, uGio);
      float f = 3.4 + 1.8 * hat(s + 9.0), v = abs(sin((uT * f + s * 40.0) * 3.14159)); return vec4(a * (1.0 - g), smoothstep(.15, .75, v), g, sin(uT * uNhip * 3.14159 + iV.x * .012) * uLac * (.6 + .4 * h) + sin(uT * (.5 + h) + s * 60.0) * .012); }
  `;
  const RA = `\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n`;
  const matNguoi = new THREE.ShaderMaterial({ uniforms: U, fog: false,
    vertexShader: DONG + `attribute vec4 p1, p2, p3; attribute float ao; varying vec2 vUv; varying vec3 vN, vW, vM; varying float vAo;
      void main() { vec4 d = dong(iM.w); vec3 p = position.xyz, c = mix(p1.xyz, p2.xyz, d.y); p = mix(p, c, d.x); p = mix(p, p3.xyz, d.z); p /= 12000.0;
        p.z += d.w * max(0.0, p.y - .3); p.y += d.z * .04 * abs(sin(uT * 7.0 + iM.w * 30.0));
        p *= fract(iV.w) + .5; float y = floor(iV.w) * .01, cy = cos(y), sy = sin(y); mat3 R = mat3(cy, 0.0, -sy, 0.0, 1.0, 0.0, sy, 0.0, cy);
        vec4 w = vec4(R * p * ${M.toFixed(2)} + iV.xyz, 1.0); vW = w.xyz; vN = R * normal; vUv = uv; vM = iM.rgb; vAo = ao; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `#include <common>\n` + DEN_GLSL + `uniform sampler2D map; uniform vec3 uTroi, uHat, uGocSk; varying vec2 vUv; varying vec3 vN, vW, vM; varying float vAo;
      void main() { vec3 c = texture2D(map, vUv).rgb, n = normalize(vN); if (vAo > .5 && vAo < 1.5) { float da = smoothstep(.04, .12, c.r - c.g) * smoothstep(.01, .05, c.g - c.b); c *= mix(vM, vec3(1.0), da); }
        vec3 d = uGocSk - vW; float l = length(d);
        vec3 L = uTroi * (.62 + .38 * n.y) + uHat * (.25 + .75 * max(0.0, dot(n, d / l))) / (1.0 + l * l * 4e-6) + denSK(vW, n);
        gl_FragColor = vec4(c * L, 1.0); ${RA} }` });
  const LUOI = [0, 1].map(m => T.kieu.map((_, k) => { const o = new THREE.Mesh(themTung(geoNguoi(k, m), m ? 60 : 16), matNguoi); o.frustumCulled = false; nhom.add(o); return o; }));
  // ghế đẩu nhựa đỏ : hộp hơi loe, mặt ghế
  const geoGhe = (() => {
    const g = new THREE.CylinderGeometry(0.2, 0.25, 0.29, 4, 1, true).rotateY(Math.PI / 4).translate(0, 0.145, 0), t = new THREE.PlaneGeometry(0.285, 0.285).rotateX(-Math.PI / 2).translate(0, 0.292, 0);
    const p = [], n = [], u = []; for (const q of [g.toNonIndexed(), t.toNonIndexed()]) { p.push(...q.attributes.position.array); n.push(...q.attributes.normal.array); u.push(...q.attributes.uv.array); }
    const r = new THREE.InstancedBufferGeometry(); r.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); r.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); r.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); return r;
  })();
  const matGhe = new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide,
    vertexShader: `attribute vec4 iV; varying vec3 vN, vW; varying vec2 vUv; void main() { float y = floor(iV.w) * .01, cy = cos(y), sy = sin(y); mat3 R = mat3(cy, 0.0, -sy, 0.0, 1.0, 0.0, sy, 0.0, cy);
      vec4 w = vec4(R * position * ${M.toFixed(2)} + iV.xyz, 1.0); vW = w.xyz; vN = R * normal; vUv = vec2(uv.x, position.y); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `#include <common>\n` + DEN_GLSL + `uniform vec3 uTroi, uHat, uGocSk; varying vec3 vN, vW; varying vec2 vUv;
      void main() { float f = fract(vUv.x * 4.0); if (vUv.y < .2 && f > .24 && f < .76) discard; vec3 n = normalize(vN), d = uGocSk - vW; float l = length(d);
        vec3 L = uTroi * (.62 + .38 * n.y) + uHat * (.25 + .75 * max(0.0, dot(n, d / l))) / (1.0 + l * l * 4e-6) + denSK(vW, n); gl_FragColor = vec4(vec3(.62, .02, .015) * L, 1.0); ${RA} }` });
  const ghe = new THREE.Mesh(themTung(geoGhe, 400), matGhe); ghe.frustumCulled = false; nhom.add(ghe);

  // ---------- chụp sẵn ảnh từng kiểu người ----------
  const COT = HUONG * TU, rt = new THREE.WebGLRenderTarget(COT * OW, T.kieu.length * OH, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, samples: 0 });
  rt.texture.anisotropy = 4;
  {
    const sc = new THREE.Scene(), cam = new THREE.OrthographicCamera(-RONG / 2, RONG / 2, CAO, 0, 0.1, 10), q = new THREE.ShaderMaterial({ uniforms: { map: { value: tex }, tu: { value: 0 }, gh: { value: 0 } }, side: THREE.DoubleSide,
      vertexShader: `attribute vec4 p1, p2, p3; attribute float ao; uniform float tu, gh; varying vec2 vUv; varying vec3 vN; varying float vAo, vY; void main() { vec3 p = gh > .5 ? position.xyz : (tu < .5 ? position.xyz : tu < 1.5 ? p1.xyz : tu < 2.5 ? p2.xyz : p3.xyz) / 12000.0; vY = p.y; vUv = uv; vN = mat3(modelMatrix) * normal; vAo = ao; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
      fragmentShader: `uniform sampler2D map; uniform float gh; varying vec2 vUv; varying vec3 vN; varying float vAo, vY; void main() { float a = .72; vec3 c;
        if (gh > .5) { float f = fract(vUv.x * 4.0); if (vY < .2 && f > .24 && f < .76) discard; c = vec3(.62, .02, .015); } else { c = texture2D(map, vUv).rgb; float da = smoothstep(.04, .12, c.r - c.g) * smoothstep(.01, .05, c.g - c.b); if (vAo > .5 && vAo < 1.5 && da < .5) a = 1.0; }
        vec3 n = normalize(vN); gl_FragColor = vec4(sqrt(c * (.62 + .22 * n.y + .22 * max(0.0, n.z))), a); }` });
    const cu = { t: renderer.getRenderTarget(), a: renderer.autoClear, xr: renderer.xr.enabled, sm: renderer.shadowMap.enabled, c: renderer.getClearColor(new THREE.Color()), ca: renderer.getClearAlpha() };
    renderer.xr.enabled = false; renderer.shadowMap.enabled = false; renderer.setClearColor(0, 0); renderer.setRenderTarget(rt); renderer.clear(); renderer.autoClear = false;
    const gheT = geoGhe.clone(); const mGhe = new THREE.Mesh(new THREE.BufferGeometry().copy(gheT), q.clone()); mGhe.material.uniforms.gh.value = 1; mGhe.material.uniforms.map.value = tex; mGhe.geometry.deleteAttribute('iV'); mGhe.geometry.deleteAttribute('iM');
    const ng = T.kieu.map((_, k) => { const g0 = geoNguoi(k, 0), g = new THREE.BufferGeometry(); for (const a in g0.attributes) g.setAttribute(a, g0.attributes[a]); g.setIndex(g0.index); const o = new THREE.Mesh(g, q); o.frustumCulled = false; return o; });
    cam.position.set(0, 0.5, 4); cam.rotation.x = -0.12; cam.updateMatrixWorld(true);
    ng.forEach((o, k) => { sc.clear(); sc.add(o, mGhe); mGhe.frustumCulled = false;
      for (let t = 0; t < TU; t++) for (let h = 0; h < HUONG; h++) {
        q.uniforms.tu.value = t; o.rotation.y = mGhe.rotation.y = -Math.PI / 2 + h * 2 * Math.PI / HUONG;   // h = 0 : nhìn thẳng mặt
        rt.viewport.set((t * HUONG + h) * OW + 1, k * OH + 1, OW - 2, OH - 2); rt.scissorTest = false; renderer.setRenderTarget(rt); renderer.render(sc, cam);
      } });
    rt.viewport.set(0, 0, rt.width, rt.height); renderer.setRenderTarget(cu.t); renderer.autoClear = cu.a; renderer.xr.enabled = cu.xr; renderer.shadowMap.enabled = cu.sm; renderer.setClearColor(cu.c, cu.ca);
    for (const o of ng) o.geometry.dispose(); mGhe.geometry.dispose(); mGhe.material.dispose(); q.dispose();
  }
  const geoXa = new THREE.InstancedBufferGeometry(); geoXa.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0], 3)); geoXa.setIndex([0, 1, 2, 0, 2, 3]); themTung(geoXa, MAX);
  geoXa.setAttribute('iK', new THREE.InstancedBufferAttribute(new Float32Array(MAX), 1));
  const matXa = new THREE.ShaderMaterial({ uniforms: { ...U, tAnh: { value: rt.texture } }, side: THREE.DoubleSide,
    vertexShader: DONG + `attribute float iK; varying vec2 vUv; varying vec3 vW, vM, vN;
      void main() { vec4 d = dong(iM.w); vec3 v = cameraPosition - iV.xyz; v.y = 0.0; v = normalize(v); vec3 r = vec3(v.z, 0.0, -v.x);
        float s = fract(iV.w) + .5, y = floor(iV.w) * .01, nh = atan(-v.z, v.x) - y, h = mod(floor(-nh / 6.283185 * ${HUONG}.0 + .5), ${HUONG}.0);
        float t = d.z > .5 ? 3.0 : d.x > .5 ? (d.y > .5 ? 1.0 : 2.0) : 0.0;
        vec3 w = iV.xyz + (r * (position.x * ${RONG} + d.w * position.y * 1.5) + vec3(0.0, position.y * ${CAO} + d.z * .04 * abs(sin(uT * 7.0 + iM.w * 30.0)), 0.0)) * s * ${M.toFixed(2)};
        vW = w; vN = v; vM = iM.rgb; vUv = vec2((t * ${HUONG}.0 + h + position.x + .5) / ${COT}.0, (iK + position.y) / ${T.kieu.length}.0); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`,
    fragmentShader: `#include <common>\n` + DEN_GLSL + `uniform sampler2D tAnh; uniform vec3 uTroi, uHat, uGocSk; varying vec2 vUv; varying vec3 vW, vM, vN;
      void main() { vec4 t = texture2D(tAnh, vUv); if (t.a < .4) discard; vec3 c = t.rgb / max(.72, t.a < .72 ? .72 : 1.0); c = c * c; c *= mix(vec3(1.0), vM, smoothstep(.84, .95, t.a));
        vec3 d = uGocSk - vW; float l = length(d); vec3 L = uTroi + uHat * (.25 + .75 * max(0.0, dot(vN, d / l))) / (1.0 + l * l * 4e-6) + denSK(vW, vN);
        gl_FragColor = vec4(c * L, 1.0); ${RA} }` });
  const xa = new THREE.Mesh(geoXa, matXa); xa.frustumCulled = false; nhom.add(xa);
  // bóng mờ dưới ghế
  const geoB = new THREE.InstancedBufferGeometry(); geoB.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, .5, .5, 0, .5, .5, 0, -.5, -.5, 0, -.5], 3)); geoB.setIndex([0, 1, 2, 0, 2, 3]); themTung(geoB, MAX);
  const bong = new THREE.Mesh(geoB, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: `attribute vec4 iV; varying vec2 vP; void main() { vP = position.xz * 2.0; gl_Position = projectionMatrix * viewMatrix * vec4(iV.xyz + position * vec3(34.0, 1.0, 34.0) + vec3(0.0, .4, 0.0), 1.0); }`,
    fragmentShader: `varying vec2 vP; void main() { gl_FragColor = vec4(0.0, 0.0, 0.0, .55 * (1.0 - smoothstep(.2, 1.0, length(vP)))); }` })); bong.frustumCulled = false; bong.renderOrder = 1; nhom.add(bong);
  // gậy phát sáng và đèn điện thoại (khi ca nhạc)
  const den = taoDenTay(U, MAX, false), uGay = den.uGay; nhom.add(den.mesh);
  for (const m of [matNguoi, matGhe, matXa]) patch?.(m);

  // ---------- chỗ ngồi ----------
  let NG = [];
  const mau = new THREE.Color(), rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(20021);
  // ds : [{ p: Vector3 (chân ghế), yaw (rad, 0 = +X) }]
  function xep(ds) {
    const tong = AO.reduce((a, x) => a + x[1], 0);
    NG = ds.slice(0, MAX).map((d, i) => {
      let r = rnd() * tong, c = 0xffffff; for (const [m, w] of AO) if ((r -= w) < 0) { c = m; break; }
      const k = Math.floor(rnd() * T.kieu.length); if (T.kieu[k].trang) c = 0xffffff;   // v37 : 13 kiểu, 11 người mẫu ; áo dài luôn trắng mau.set(c);
      let y = d.yaw + (rnd() - .5) * .35; y = ((y % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
      return { p: d.p, k, v: [d.p.x, d.p.y, d.p.z, Math.floor(y * 100) + (.42 + rnd() * .14)], m: [mau.r, mau.g, mau.b, .02 + rnd() * .96], d: 0 };
    });
    let n = 0; for (const x of NG) { geoB.attributes.iV.array.set(x.v, n * 4); n++; } geoB.instanceCount = n; geoB.attributes.iV.needsUpdate = true;
    den.xep(NG);
    luc = -9;
  }
  let luc = -9; const cu = new THREE.Vector3(1e9, 0, 0);
  function chiaMuc(cam) {
    if (cu.distanceTo(cam) < 12 && luc > 0) return; cu.copy(cam); luc = 1;
    for (const x of NG) x.d = x.p.distanceTo(cam);
    const ds = [...NG].sort((a, b2) => a.d - b2.d), dem = LUOI.map(l => l.map(() => 0)); let nx = 0, ng = 0;
    const ghi = (g, i, x) => { g.attributes.iV.array.set(x.v, i * 4); g.attributes.iM.array.set(x.m, i * 4); };
    let sg = 0, sv = 0;
    for (const x of ds) {
      const m = x.d < 4 * M && sg < TOI_DA[0] ? 0 : x.d < 8 * M && sv < TOI_DA[1] ? 1 : 2;
      if (m < 2 && dem[m][x.k] < (m ? 60 : 16)) { ghi(LUOI[m][x.k].geometry, dem[m][x.k]++, x); if (ng < 400) ghi(geoGhe, ng++, x); m ? sv++ : sg++; }
      else { ghi(geoXa, nx, x); geoXa.attributes.iK.array[nx] = x.k; nx++; }
    }
    LUOI.forEach((l, m) => l.forEach((o, k) => { o.geometry.instanceCount = dem[m][k]; o.visible = dem[m][k] > 0; }));
    geoGhe.instanceCount = ng; geoXa.instanceCount = nx;
    for (const g of [...LUOI.flat().map(o => o.geometry), geoGhe, geoXa]) { g.attributes.iV.needsUpdate = g.attributes.iM.needsUpdate = true; if (g.attributes.iK) g.attributes.iK.needsUpdate = true; }
  }
  const DICH = { vo: 0, gio: 0, lac: 0, gay: 0 };
  return {
    nhom, U, DICH, rt, get so() { return NG.length; }, xep,
    image(dt, cam) {
      if (!nhom.visible) return; U.uT.value += dt; const k = Math.min(1, dt * 2.5);
      U.uVo.value += (DICH.vo - U.uVo.value) * k; U.uGio.value += (DICH.gio - U.uGio.value) * k; U.uLac.value += (DICH.lac - U.uLac.value) * k; uGay.value += (DICH.gay - uGay.value) * k; den.mesh.visible = uGay.value > .02;
      chiaMuc(cam);
    },
  };
}
