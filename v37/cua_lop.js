// v29 (anh LE) : cửa sổ và cửa lớp 3D thay cho cửa vẽ trên tường.
// Mỗi ô cửa trong cua/cua_lop.json : loai (S, H, N = cửa sổ 4, 6, 2 cánh ; D = cửa ra vào), p = giữa mép dưới, n = hướng ra ngoài, w × h, và
//   goc = góc mở từng cánh (độ). Cửa ra vào : [trái, phải]. Cửa sổ 4 cánh : [trái ngoài, trái trong, phải ngoài, phải trong],
//   mo = góc khi mở hết, mau = trang (trắng sữa) hoặc nau (nâu cánh gián).
//   Cửa sổ hội trường (H) có 6 cánh, mỗi bên 3 : [ngoài, giữa, trong] × 2.
//   cánh trong gắn vào mép cánh ngoài nên góc của nó tính so với cánh ngoài.
// Trong game : E = mở / đóng cửa ra vào ; cửa sổ đứng yên ; bấm giữ vào cửa = chỉnh góc từng cánh (nhớ trên máy này). Từ bên ngoài : __cua.dat(i, [góc…]).
// Cài đặt → Hiệu năng : PERF.nan = nan hoa 3D khi gần (tắt = ảnh trong suốt), PERF.kinh = kính phản chiếu,
//   PERF.anh = cửa xa hơn PERF.xacua mét chỉ là một tấm ảnh (2 tam giác), chụp ngay trong game từ cửa 3D.
// Mô hình : outils/cua_mo_hinh.py ; tường, phòng, ánh sáng : outils/cua_anh_sang.py.
// Ánh sáng : cua_d/i.png có một ô nhỏ cho mỗi mặt cánh và khung (ô số k của mỗi cửa : khung trước, khung sau, từng cánh trước, sau) ;
//   cửa ra vào tính hai lần, lúc đóng và lúc mở, trong game trộn theo góc. bong.png = bóng ở khe, mép ván (chung cho mỗi loại).
import * as THREE from 'three';
import { GLTFLoader } from '../lib/addons/GLTFLoader.js';
import { dungTang2 } from './tang2.js';

const G = await new Promise(r => { const f = () => window.__game ? r(window.__game) : setTimeout(f, 200); f(); });
const M = 39.37, KHO = 'lycee-cua2', RAD = Math.PI / 180, XA_GAN = 20 * M, XA_NAN = 6 * M, O = G.CUA.o, N = O.length;
const gl = new GLTFLoader(), tl = new THREE.TextureLoader();
async function lm(f, truc) {
  const t = await tl.loadAsync('../v29/cua/' + f); t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter;
  if (truc) { t.format = THREE.RedFormat; t.colorSpace = THREE.NoColorSpace; } else t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const [phong, cua, LOAI, tD, tI] = await Promise.all([gl.loadAsync('../v29/cua/phong.glb'), gl.loadAsync('../v29/cua/cua.glb'), fetch('../v29/cua/loai.json').then(r => r.json()), lm('tuong_d.jpg', true), lm('tuong_i.jpg', false)]);
const [cD, cI, BONG] = await Promise.all([lm('cua_d.png', true), lm('cua_i.png', false), lm('bong.png', true)]);
BONG.generateMipmaps = true; BONG.minFilter = THREE.LinearMipmapLinearFilter;
const LMP = (d, i) => ({ dA: { value: d }, dB: { value: d }, iA: { value: i }, iB: { value: i } });
const aniso = Math.min(8, G.renderer.capabilities.getMaxAnisotropy());

// ---------- tường, sàn, trần mới ----------
phong.scene.traverse(o => {
  if (!o.isMesh) return;
  const g = o.geometry; g.setAttribute('lmuv', g.attributes.uv1);
  o.material.map.anisotropy = aniso; o.material = G.lmMaterial(o.material.map, false, null, LMP(tD, tI)); o.material.customProgramCacheKey = () => 'truCong';
});
dungTang2(phong.scene); G.world.add(phong.scene);

// ---------- ánh sáng tính sẵn của cửa ----------
const S = G.CUA.sang, sang = LMP(cD, cI), KL = Object.keys(LOAI);
// ---------- kính phản chiếu : ảnh toàn cảnh (cube) của sân trường, chụp một lần sau khi vào game, mỗi khung hình một mặt ----------
const SAN = G.H2T(800, 860, 110), CO = matchMedia('(pointer:coarse)').matches ? 128 : 256;
const PC = { rt: null, tPC: { value: null }, uPC: { value: 0 }, uPCk: { value: 1 }, mat: -90, cam: null };
function chupSan() {   // gọi mỗi khung hình cho đến khi đủ 6 mặt
  if (!G.PERF.kinh || PC.mat > 5 || ++PC.mat < 0) return;
  const r = G.renderer;
  if (!PC.rt) {
    PC.rt = new THREE.WebGLCubeRenderTarget(CO, { type: THREE.HalfFloatType, generateMipmaps: false, minFilter: THREE.LinearMipmapLinearFilter });
    PC.cam = new THREE.CubeCamera(4, 9000, PC.rt); PC.cam.coordinateSystem = r.coordinateSystem; PC.cam.updateCoordinateSystem(); PC.cam.position.copy(SAN); PC.cam.updateMatrixWorld(true);
  }
  const giu = [], dat = (o, v) => { if (o.visible !== v) { giu.push([o, o.visible]); o.visible = v; } }, xaLod = G.U_LOD.uLodR.value;
  for (const c of G.CHUNKS) { const d = SAN.distanceTo(c.c) - c.r; dat(c.mesh, d < 6000 && c.kind !== 'herbe' && !(c.lod === 'pres' && d >= xaLod) && !(c.kind === 'arbre' && !G.PERF.cay)); }
  for (const e of [...G.EAUX, ...G.DO_HO.luoi]) dat(e, false);
  for (const o of G.scene.children) if (o.userData.perso) dat(o, false);   // không chụp người chơi
  dat(nhom, false);
  const cu = r.getRenderTarget(), mat = r.getActiveCubeFace(), mip = r.getActiveMipmapLevel(), xr = r.xr.enabled, sm = r.shadowMap.autoUpdate;
  r.xr.enabled = false; r.shadowMap.autoUpdate = false; PC.rt.texture.generateMipmaps = PC.mat === 5;
  r.setRenderTarget(PC.rt, PC.mat); r.state.buffers.depth.setMask(true); r.clear(); r.render(G.scene, PC.cam.children[PC.mat]);
  r.setRenderTarget(cu, mat, mip); r.xr.enabled = xr; r.shadowMap.autoUpdate = sm;
  for (const [o, v] of giu) o.visible = v;
  if (PC.mat === 5) { PC.mat = 6; PC.tPC.value = PC.rt.texture; PC.kI = G.LM.kI.value || 1; }
}
function vatLieu(m) {
  const kinh = m.name === 'kinh', mat = G.lmMaterial(m.map || null, false, null, sang), truoc = mat.onBeforeCompile;
  mat.vertexColors = true;
  if (kinh || m.name === 'sat_xa') { mat.transparent = true; mat.depthWrite = false; mat.side = THREE.DoubleSide; }
  if (m.map) m.map.anisotropy = aniso;
  mat.onBeforeCompile = (sh, r) => {
    truoc(sh, r);
    // aCua = ô ánh sáng (đóng, mở), độ trộn, độ mở ; aHuong = hướng ra ngoài (x, z) ; aT = chỗ trên cánh / khung (0..1), mặt sau, cột trong bong.png
    sh.uniforms.tBong = { value: BONG };
    const go = m.name === 'son';
    sh.vertexShader = sh.vertexShader.replace('attribute vec2 lmuv;', 'attribute vec4 aCua, aT; attribute vec2 aHuong; varying vec2 vLmMo, vBong; varying float vTron, vMat;' + (kinh ? ' varying vec3 vN3, vV3;' : ''))
      .replace('vLmUv = lmuv;', `vec3 nC = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
        vec2 oC = aCua.xy + aT.z, pC = .5 + aT.xy * vec2(${S.nx - 1}.0, ${S.ny - 1}.0);
        vLmUv = (vec2(mod(oC.x + .01, ${S.cot}.0) - .01, floor((oC.x + .01) / ${S.cot}.0)) * vec2(${S.nx}.0, ${S.ny}.0) + pC) / vec2(${S.w}.0, ${S.h}.0);
        vLmMo = (vec2(mod(oC.y + .01, ${S.cot}.0) - .01, floor((oC.y + .01) / ${S.cot}.0)) * vec2(${S.nx}.0, ${S.ny}.0) + pC) / vec2(${S.w}.0, ${S.h}.0);
        vTron = aCua.z; vBong = vec2((aT.w + aT.z + clamp(aT.x, .006, .994)) / ${KL.length * 4}.0, aT.y); vMat = .93 + .1 * nC.y - (abs(normal.z) < .5 ? .16 : 0.0);`
        + (kinh ? ' vN3 = nC; vV3 = cameraPosition - (modelMatrix * instanceMatrix * vec4(position, 1.0)).xyz;' : ''));
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vLmMo, vBong; varying float vTron, vMat; uniform sampler2D tBong;' + (kinh ? ' varying vec3 vN3, vV3;' : ''))
      .replace('vec3 lmc = lmLight(vLmUv);', 'vec3 lmc = lmLight(vLmUv); if (vTron > .001) lmc = mix(lmc, lmLight(vLmMo), vTron);')
      .replace('#include <map_fragment>', '#include <map_fragment>\n' + (kinh
        ? 'float fr = pow(1.0 - abs(dot(normalize(vN3), normalize(vV3))), 3.0); diffuseColor = vec4(mix(vec3(.55, .66, .64), vec3(.86, .93, .97), fr), .13 + .5 * fr);'
        : go ? 'float bg = min(1.0, texture2D(tBong, vBong).r * 1.333); diffuseColor.rgb *= vMat * bg * mix(1.0, bg, .6);' : ''));
    if (kinh) {
      sh.uniforms.tPC = PC.tPC; sh.uniforms.uPC = PC.uPC; sh.uniforms.uPCk = PC.uPCk;
      sh.vertexShader = sh.vertexShader.replace('varying vec3 vN3, vV3;', 'varying vec3 vN3, vV3; varying float vTrong;').replace(' vN3 = nC;', ' vN3 = nC; vTrong = (1.0 - aCua.w) * step(dot(cameraPosition.xz - (modelMatrix * instanceMatrix * vec4(position, 1.0)).xz, aHuong), 0.0);');
      // nhìn từ trong phòng thì kính chỉ phản chiếu rất nhẹ (trong phòng tối hơn sân)
      sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '').replace('varying vec3 vN3, vV3;', 'varying vec3 vN3, vV3; varying float vTrong; uniform samplerCube tPC; uniform float uPC, uPCk;')
        .replace('#include <opaque_fragment>', `if (uPC > 0.0) {
          vec3 vP = normalize(vV3), nP = normalize(vN3); float F = (.2 + .7 * pow(1.0 - abs(dot(nP, vP)), 3.0)) * mix(1.0, .2, vTrong), a0 = .13, a1 = 1.0 - (1.0 - a0) * (1.0 - F);
          outgoingLight = (outgoingLight * a0 * (1.0 - F) + min(textureCube(tPC, reflect(-vP, nP)).rgb, vec3(1.5)) * uPCk * F) / a1; diffuseColor.a = a1; }
          #include <opaque_fragment>`);
    }
  };
  mat.customProgramCacheKey = () => 'cua_' + m.name;
  return mat;
}
// màu sơn gỗ, nhân với màu trắng sữa của mô hình
const MAU = { trang: new THREE.Color(1, 1, 1), nau: new THREE.Color().setRGB(.215, .085, .045) };
const MAT = {};
const nhom = new THREE.Group(); nhom.name = 'cua_lop'; G.world.add(nhom);
// phần theo khung (khong) và theo cánh (canh) ; canhp = cánh bên phải (tay nắm đối xứng)
const KHUNG = { gan: ['khung_gan', 'kinh_khung', 'nan_gan'], xa: ['khung_xa', 'kinh_khung', 'nan_xa'] }, CANH = { gan: ['canh_gan', 'canhp_gan', 'kinh_canh', 'nanc_gan'], xa: ['canh_xa', 'kinh_canh', 'nanc_xa'] };
const PHAN = {};   // « S_khung_gan » → InstancedMesh
for (const k in LOAI) {
  const so = O.filter(o => o.loai === k).length; if (!so) continue;
  for (const ten of new Set([...KHUNG.gan, ...KHUNG.xa, ...CANH.gan, ...CANH.xa])) {
    const n = cua.scene.getObjectByName(`${k}_${ten}`); if (!n) continue;
    const c = /canh|nanc/.test(ten) ? LOAI[k].n : 1, mat = MAT[n.material.name] ||= vatLieu(n.material);
    const geo = n.geometry.clone(), a = new THREE.InstancedBufferAttribute(new Float32Array(so * c * 4), 4); a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('aCua', a);
    const h = new THREE.InstancedBufferAttribute(new Float32Array(so * c * 2), 2); h.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('aHuong', h);
    const lc = /canh|nanc/.test(ten), [x0, y0, x1, y1] = LOAI[k][lc ? 'vc' : 'vk'], P = geo.attributes.position, Nn = geo.attributes.normal, t = new Float32Array(P.count * 4), nd = v => Math.min(1, Math.max(0, v));
    for (let i = 0; i < P.count; i++) t.set([nd((P.getX(i) - x0) / (x1 - x0)), nd((P.getY(i) - y0) / (y1 - y0)), Nn.getZ(i) < -.01 ? 1 : 0, KL.indexOf(k) * 4 + (lc ? 0 : 2)], i * 4);
    geo.setAttribute('aT', new THREE.BufferAttribute(t, 4));
    const im = new THREE.InstancedMesh(geo, mat, so * c); im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.frustumCulled = false; im.count = 0; im.name = `${k}_${ten}`;
    if (n.material.name === 'son') { im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(so * c * 3).fill(1), 3); im.instanceColor.setUsage(THREE.DynamicDrawUsage); }
    im.renderOrder = ten.startsWith('kinh') ? .2 : /xa$/.test(ten) && ten.startsWith('nan') ? .1 : 0;
    PHAN[im.name] = im; nhom.add(im);
  }
}

// ---------- từng ô cửa ----------
const khoaCua = o => o.loai + o.p.map(Math.round).join('_');
let nho = {}; try { nho = JSON.parse(localStorage.getItem(KHO) || '{}'); } catch {}
const luu = () => { try { localStorage.setItem(KHO, JSON.stringify(nho)); } catch {} };
const _s = new THREE.Matrix4(), _r = new THREE.Matrix4(), _t = new THREE.Matrix4(), _q = new THREE.Vector3();
const VAT = O.map((o, i) => {
  const L = LOAI[o.loai], n3 = new THREE.Vector3(o.n[0], 0, -o.n[1]), len = new THREE.Vector3(0, 1, 0), goc3 = G.H2T(...o.p);
  const nen = new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(len, n3), len, n3).scale(_q.set(M, M, M)).setPosition(goc3);
  const x = { i, o, L, n3, p: goc3, tam: goc3.clone().setY(goc3.y + o.h / 2), nen, sx: o.w / M / L.w, sy: o.h / M / L.h, mac: o.goc.slice(), goc: (nho[khoaCua(o)]?.length === o.goc.length ? nho[khoaCua(o)] : o.goc).map(Number), canh: [], khung: null, dich: null };
  x.khung = nen.clone().multiply(_s.makeScale(x.sx, x.sy, 1)); xoay(x); return x;
});
function xoay(x) {   // góc mở → ma trận từng cánh
  const { L, sx, sy, goc } = x, X = (L.w / 2 - L.khung) * sx, moi = L.n / 2; x.canh.length = 0;
  for (const dau of [1, -1]) {   // 1 = trái, -1 = phải (nhìn từ ngoài vào)
    const m = x.nen.clone().multiply(_t.makeTranslation(-dau * X, L.y0 * sy, L.truc)); let t = 0;
    for (let j = 0; j < moi; j++) {
      const g = goc[(dau > 0 ? 0 : moi) + j]; t += g;
      if (j) m.multiply(_t.makeTranslation(dau * L.wl * sx, 0, 0));
      m.multiply(_r.makeRotationY(-dau * g * RAD));
      x.canh.push({ phai: dau < 0, tron: x.o.gmo ? Math.min(1, g / x.o.gmo[(dau > 0 ? 0 : moi) + j]) : 0, goc: t, ban: m.clone(), dau, mo: Math.min(1, Math.max(0, Math.abs(Math.sin(Math.min(t, 90) * RAD)))), m: m.clone().multiply(_s.makeScale(sx, sy, 1)).multiply(_t.makeTranslation(dau < 0 ? -L.wl : 0, 0, -L.truc)) });
    }
  }
  if (x.o.loai === 'D') G.chanCua(x.i, x.o.khoa || Math.min(...goc) < 45);   // hai cánh cùng mở thì mới đi qua được
}
let moi = true, chupLai = true;   // có cửa vừa đổi ; phải chụp lại ảnh các cửa
const dat = (i, goc) => { const x = VAT[i]; x.goc = x.goc.map((g, k) => Math.max(0, Math.min(180, +(goc[k] ?? g)))); xoay(x); moi = chupLai = true; };
function chuyen(x, goc) { x.dich = goc; nho[khoaCua(x.o)] = goc; luu(); }
function moDong(x) {
  if (x.o.loai !== 'D') return;   // anh LE : cửa sổ không đổi trong game, ánh sáng tính sẵn một lần
  if (x.o.khoa && x.o.loai === 'D') return G.indice('🔒 Cửa này khóa rồi.');
  if (x.o.loai === 'D') return chuyen(x, (x.dich || x.goc).some(g => g < 45) ? (x.mac.every(g => g >= 45) ? x.mac : x.o.mo).slice() : [0, 0]);
}

// ---------- mỗi khung hình : cánh đang quay, bản nhiều mặt (gần) hay ít mặt (xa) ----------
const cam = new THREE.Vector3(), huong = new THREE.Vector3(); let dauCu = '', luc = performance.now();
function ghi(ten, x, m, o, moO, tron, mo) {   // o, moO : ô ánh sáng lúc đóng, lúc mở
  const im = PHAN[`${x.o.loai}_${ten}`]; if (!im) return;
  const k = im.count++, g = im.geometry.attributes; im.setMatrixAt(k, m); g.aCua.setXYZW(k, o, moO, tron, mo); g.aHuong.setXY(k, x.n3.x, x.n3.z);
  if (im.instanceColor) im.setColorAt(k, MAU[x.o.mau] || MAU.trang);
}
// bóng mềm của cánh cửa ra vào : dưới chân cánh, và trên tường phía sau cánh mở sát tường (cửa sổ : đã tính sẵn trong ánh sáng của tường)
const bongDat = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), im = g.createImageData(64, 64), f = v => { const t = Math.min(1, Math.min(v, 63 - v) / 20); return t * t * (3 - 2 * t); };
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) im.data[(y * 64 + x) * 4 + 3] = 255 * f(x) * f(y);
  g.putImageData(im, 0, 0);
  const mat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity: .5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), mat, O.filter(o => o.loai === 'D').length * 4); m.frustumCulled = false; m.count = 0; m.renderOrder = .05; m.name = 'bong_canh'; nhom.add(m); return m;
})();
const NAM = new THREE.Matrix4().makeRotationX(-Math.PI / 2);
function ghiBong(x, c) {
  const L = x.L, w = L.wl * x.sx, h = L.hl * x.sy;
  _s.copy(c.ban).multiply(_t.makeTranslation(c.dau * w / 2, -L.y0 * x.sy + .006, -.03)).multiply(NAM).scale(_q.set(w + .08, .34, 1)); bongDat.setMatrixAt(bongDat.count++, _s);
  if (c.goc < 150) return;
  _s.copy(x.nen).multiply(_t.makeTranslation(-c.dau * ((L.w / 2 - L.khung) * x.sx + w / 2), L.y0 * x.sy + h / 2 - .03, .006)).scale(_q.set(w + .2, h + .16, 1)); bongDat.setMatrixAt(bongDat.count++, _s);
}
// ---------- cửa ở xa = ảnh (anh LE) : mỗi cửa một ô 64 × 64 trong một ảnh chung, chụp thẳng từ phía trước, đủ góc mở, ánh sáng và kính trong ----------
const OA = 64, LE = 2, HA = Math.ceil(Math.sqrt(N)), CA = { w: HA * OA, h: Math.ceil(N / HA) * OA }, LOP = 7;
const ANH = (() => {
  const rt = new THREE.WebGLRenderTarget(CA.w, CA.h, { type: THREE.HalfFloatType, samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); rt.texture.anisotropy = aniso;
  const uSang = { value: 1 }, mat = new THREE.MeshBasicMaterial({ map: rt.texture, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  mat.onBeforeCompile = sh => {
    sh.uniforms.uSangA = uSang;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aO;').replace('#include <uv_vertex>', `vMapUv = (aO * ${OA}.0 + ${LE}.0 + uv * ${OA - 2 * LE}.0) / vec2(${CA.w}.0, ${CA.h}.0);`);
    // ảnh chụp đã nhân sẵn độ trong : chia lại
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uSangA;').replace('#include <map_fragment>', 'vec4 cA = texture2D(map, vMapUv); if (cA.a < .02) discard; diffuseColor = vec4(cA.rgb / cA.a * uSangA, cA.a);');
  };
  G.patchPost(mat); mat.customProgramCacheKey = () => 'cua_anh';
  const geo = new THREE.PlaneGeometry(1, 1), o = new THREE.InstancedBufferAttribute(new Float32Array(N * 2), 2); o.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('aO', o);
  const im = new THREE.InstancedMesh(geo, mat, N); im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.frustumCulled = false; im.count = 0; im.name = 'cua_anh'; im.renderOrder = .1; nhom.add(im);
  const may = new THREE.OrthographicCamera(0, CA.w, CA.h, 0, 4980, 5020); may.position.z = 5000; may.layers.set(LOP);   // máy ở xa để kính được nhìn thẳng, không bị trắng như nhìn xiên
  for (const k in PHAN) PHAN[k].layers.enable(LOP);
  return { rt, im, may, uSang, kI: 1, kD: 0 };
})();
const _nn = new THREE.Matrix4(), _o = new THREE.Matrix4();
function capNhat() { for (const k in PHAN) { const im = PHAN[k]; im.visible = im.count > 0; im.instanceMatrix.needsUpdate = true; im.geometry.attributes.aCua.needsUpdate = im.geometry.attributes.aHuong.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; } }
function chupCua() {   // xếp mọi cửa (bản ít mặt) lên một mặt phẳng, mỗi cửa vào ô của nó, rồi vẽ một lần
  for (const k in PHAN) PHAN[k].count = 0;
  for (const x of VAT) {
    const { L, sx, sy } = x, w = L.wl; let a = -(L.w / 2 + .03) * sx, b = -a; _nn.copy(x.nen).invert();
    for (const c of x.canh) for (const u of [0, w]) { _p.set(u, 0, 0).applyMatrix4(c.m).applyMatrix4(_nn); a = Math.min(a, _p.x); b = Math.max(b, _p.x); }
    const y0 = x.o.loai === 'D' ? 0 : -.05, y1 = (L.h + .03) * sy; x.khoAnh = [a, y0, b, y1];
    const s = OA - 2 * LE; _o.makeTranslation((x.i % HA) * OA + LE, Math.floor(x.i / HA) * OA + LE, 0).multiply(_t.makeScale(s / (b - a), s / (y1 - y0), 1)).multiply(_t.makeTranslation(-a, -y0, 0)).multiply(_nn);
    veCua(x, 'xa', t => t, _o);
  }
  capNhat(); bongDat.visible = false;
  const r = G.renderer, cu = r.getRenderTarget(), mat = r.getActiveCubeFace(), mip = r.getActiveMipmapLevel(), xr = r.xr.enabled, sm = r.shadowMap.autoUpdate, al = r.getClearAlpha(), mau = r.getClearColor(new THREE.Color()), con = G.POST.uCon.value, sat = G.POST.uSat.value, pc = PC.uPC.value, fog = G.scene.fog, f0 = fog.near, f1 = fog.far;
  r.xr.enabled = false; r.shadowMap.autoUpdate = false; G.POST.uCon.value = G.POST.uSat.value = 1; PC.uPC.value = 0; fog.near = 1e6; fog.far = 2e6; r.setRenderTarget(ANH.rt); r.setClearColor(0, 0); r.clear(); r.render(G.scene, ANH.may);
  r.setRenderTarget(cu, mat, mip); r.setClearColor(mau, al); r.xr.enabled = xr; r.shadowMap.autoUpdate = sm; G.POST.uCon.value = con; G.POST.uSat.value = sat; PC.uPC.value = pc; fog.near = f0; fog.far = f1;
  ANH.kI = G.LM.kI.value || 1; ANH.kD = G.LM.kD.value; chupLai = false; moi = true;
}
function veCua(x, b, nan, truoc) {   // ghi khung và các cánh của một cửa ; truoc : ma trận nhân thêm bên trái (khi chụp ảnh)
  const m = a => truoc ? _r.multiplyMatrices(truoc, a) : a;
  for (const t of KHUNG[b]) ghi(nan(t), x, m(x.khung), x.o.k, x.o.k, 0, 0);
  x.canh.forEach((c, j) => {
    const o = x.o.k + 2 + 2 * j, moO = x.o.gmo ? o + 2 * x.canh.length : o;
    for (const t of CANH[b]) if (!(t === 'canh_gan' && c.phai) && !(t === 'canhp_gan' && !c.phai)) ghi(nan(t), x, m(c.m), o, moO, c.tron, c.mo);
    if (!truoc && x.o.loai === 'D' && b === 'gan') ghiBong(x, c);
  });
}
let kDCu = -1;
function ve() {   // v36 (anh LE) : đang có chương trình trên sân khấu thì mọi cửa, gần hay xa, đều là ảnh
  chupSan(); PC.uPC.value = PC.tPC.value && G.PERF.kinh ? 1 : 0; if (PC.kI) PC.uPCk.value = G.LM.kI.value / PC.kI;
  const now = performance.now(), dt = Math.min(.1, (now - luc) / 1000); luc = now;
  for (const x of VAT) if (x.dich) {
    let xong = true;
    x.goc = x.goc.map((g, k) => { const d = x.dich[k] - g, b = 150 * dt; if (Math.abs(d) <= b) return x.dich[k]; xong = false; return g + Math.sign(d) * b; });
    if (xong) { x.dich = null; chupLai = true; } xoay(x); moi = true;
  }
  G.camera.getWorldPosition(cam); G.camera.getWorldDirection(huong);
  const gan = Math.min(XA_GAN, window.__lod?.uLodR.value ?? XA_GAN), show = !!G.SK?.ct && G.SK.ct !== 'chup', coAnh = G.PERF.anh || show, xaAnh = (+G.PERF.xacua || 50) * M; let dau = '';
  for (const x of VAT) {
    const d = cam.distanceTo(x.tam), truoc = _q.copy(x.tam).sub(cam).dot(huong);
    x.muc = truoc < -120 || d > 9000 ? 0 : show ? 4 : d < gan ? (d < XA_NAN && G.PERF.nan ? 3 : 2) : coAnh && d > xaAnh && !x.dich ? 4 : 1; dau += x.muc;   // sau lưng thì khỏi vẽ
  }
  const kD = G.LM.kD.value, yen = show && kD === kDCu && Math.abs(kD - ANH.kD) > .01; kDCu = kD;   // yen : trời vừa tối hẳn, chụp lại lần cuối cho đúng ánh sáng
  if (coAnh && (chupLai || yen || Math.abs(kD - ANH.kD) > .15) && dau.includes('4')) chupCua();   // nắng đổi (hoàng hôn) thì cũng chụp lại
  ANH.uSang.value = G.LM.kI.value / ANH.kI;
  if (dau === dauCu && !moi) return; dauCu = dau; moi = false;
  for (const k in PHAN) PHAN[k].count = 0; bongDat.count = ANH.im.count = 0;
  for (const x of VAT) {
    if (!x.muc) continue;
    if (x.muc === 4) {
      const [a, y0, c, y1] = x.khoAnh, k = ANH.im.count++; ANH.im.geometry.attributes.aO.setXY(k, x.i % HA, Math.floor(x.i / HA));
      ANH.im.setMatrixAt(k, _s.copy(x.nen).multiply(_t.makeTranslation((a + c) / 2, (y0 + y1) / 2, .02)).scale(_q.set(c - a, y1 - y0, 1))); continue;
    }
    const b = x.muc >= 2 ? 'gan' : 'xa', nan = t => x.muc === 2 ? t.replace(/^(nanc?)_gan$/, '$1_xa') : t;   // nan sắt 3D chỉ vẽ trong 6 m, xa hơn là tấm phẳng
    veCua(x, b, nan);
  }
  capNhat();
  ANH.im.visible = ANH.im.count > 0; ANH.im.instanceMatrix.needsUpdate = ANH.im.geometry.attributes.aO.needsUpdate = true;
  bongDat.visible = bongDat.count > 0; bongDat.instanceMatrix.needsUpdate = true;
}
addEventListener('frame', ve);

// ---------- chọn cửa : tia nhìn trúng ô cửa hoặc một cánh ----------
const _inv = new THREE.Matrix4(), _ray = new THREE.Ray(), _p = new THREE.Vector3(), hop = new THREE.Box3();
function cham(x, tia) {
  let t = null; const { L } = x;
  const thu = (m, x0, y0, x1, y1) => {
    _ray.copy(tia).applyMatrix4(_inv.copy(m).invert()); hop.min.set(x0, y0, -.06); hop.max.set(x1, y1, .03);
    if (_ray.intersectBox(hop, _p)) { const d = _p.applyMatrix4(m).distanceTo(tia.origin); if (t === null || d < t) t = d; }
  };
  thu(x.khung, -L.w / 2, 0, L.w / 2, L.h); for (const c of x.canh) thu(c.m, 0, 0, L.wl, L.hl);
  return t;
}
const nhanMo = x => (x.dich || x.goc).some(g => g < 45) ? '🚪 Mở cửa' : '🚪 Đóng cửa';
for (const x of VAT) G.GIU.them({
  cham: tia => { if (x.tam.distanceTo(tia.origin) > 11 * M) return null; const t = cham(x, tia); return t === null ? null : Math.max(0, t - 12); },   // tường chặn tia ở mặt trong, cửa nằm sâu hơn một chút
  muc: () => x.o.loai !== 'D' ? [{ nhan: '📐 Chỉnh góc mở từng cánh…', lam: () => moBang(x) }] : x.o.khoa ? [{ nhan: '🔒 Cửa khóa', lam: () => moDong(x) }] : [{ nhan: nhanMo(x), lam: () => moDong(x) }, { nhan: '📐 Chỉnh góc mở từng cánh…', lam: () => moBang(x) }],
});
const TIA = new THREE.Ray();
window.__ghe?.THEM.push(P => {   // phím E : cửa đang nhìn trong tầm tay
  TIA.origin.copy(G.H2T(P[0], P[1], P[2] + 28)); G.camera.getWorldDirection(TIA.direction); let b = null, bd = 2.2 * M;
  for (const x of VAT) {
    if (x.o.loai !== 'D' || x.o.khoa || Math.abs(x.tam.y - TIA.origin.y) > 90 || x.tam.distanceTo(TIA.origin) > 4 * M) continue;
    const t = cham(x, TIA); if (t !== null && t < bd) { bd = t; b = x; }
  }
  return b && { d: bd, nhan: nhanMo(b) + ' (E)', lam: () => moDong(b) };
});

// ---------- bảng chỉnh góc ----------
const bang = document.createElement('div'); bang.id = 'cuaBang'; bang.setAttribute('role', 'dialog'); bang.setAttribute('aria-label', 'Chỉnh góc mở cửa'); document.body.append(bang);
const TEN = { 2: ['Cánh trái', 'Cánh phải'], 4: ['Cánh trái, ngoài', 'Cánh trái, trong', 'Cánh phải, ngoài', 'Cánh phải, trong'], 6: ['Trái, cánh ngoài', 'Trái, cánh giữa', 'Trái, cánh trong', 'Phải, cánh ngoài', 'Phải, cánh giữa', 'Phải, cánh trong'] };
const dongBang = () => { if (!bang.classList.contains('on')) return; bang.classList.remove('on'); G.reprendreSouris(); };
function moBang(x) {
  bang.textContent = ''; const h = document.createElement('h3'); h.textContent = x.o.loai === 'D' ? 'Góc mở cửa ra vào' : 'Góc mở cửa sổ'; bang.append(h);
  x.dich = null; const o = [];
  const hien = () => o.forEach(([ip, so], k) => { ip.value = Math.round(x.goc[k]); so.textContent = Math.round(x.goc[k]) + '°'; });
  TEN[x.L.n].forEach((ten, k) => {
    const l = document.createElement('label'), t = document.createElement('span'), so = document.createElement('output'), ip = document.createElement('input');
    t.textContent = ten; ip.type = 'range'; ip.min = 0; ip.max = 180; ip.step = 1; l.append(t, so, ip); bang.append(l); o.push([ip, so]);
    ip.addEventListener('input', () => { const g = x.goc.slice(); g[k] = +ip.value; dat(x.i, g); nho[khoaCua(x.o)] = x.goc; luu(); hien(); });
  });
  const n = document.createElement('div'); n.className = 'nut'; bang.append(n);
  const nut = (ten, f) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = ten; b.addEventListener('click', f); n.append(b); };
  const ca = g => () => { dat(x.i, g); nho[khoaCua(x.o)] = x.goc; luu(); hien(); };
  nut('Đóng hết', ca(x.goc.map(() => 0))); nut('Mở hết', ca(x.o.mo));
  nut('Như lúc đầu', () => { dat(x.i, x.mac); delete nho[khoaCua(x.o)]; luu(); hien(); }); nut('Xong', dongBang);
  hien(); bang.classList.add('on'); setTimeout(() => G.libererSouris(), 0);
}
document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement) bang.classList.remove('on'); });
addEventListener('keydown', e => { if (e.code === 'Escape') dongBang(); });

window.__cua = { ANH, chupCua, PC, VAT, PHAN, dat, moDong: i => moDong(VAT[i]), moBang: i => moBang(VAT[i]), LOAI, nhom };
