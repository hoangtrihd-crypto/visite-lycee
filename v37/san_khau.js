// v30 (anh LE) : sân khấu trường, trước phông xanh ở bục cột cờ, theo ảnh cũ của anh LE.
// Bình thường không có gì. Khi có chương trình mới hiện ra : mái che « Tiên học lễ - Hậu học văn », giàn đèn, phông, khán giả, trời hoàng hôn.
//   gameshow : do_vui.js (đứng yên, nhìn quanh được ; câu hỏi và câu trả lời ở bên dưới)
//   ca nhạc, lễ, chiếu video : đi lại tự do
//   chụp ảnh chung ghép dần : anh_chung.js
// Tọa độ viết theo Hammer (x đông, y bắc, z lên ; 1 m = 39,37). Bục : x −340..−65, y 393..1127, z 40 ; sân : z 22.
import * as THREE from 'three';
import { taoKhanGia, DEN, DEN_GLSL, SO_DEN } from './khan_gia.js';
import { taoPhong, PHONG_MAC } from './sk_phong.js';
import { AM, NHAC, moAm } from './sk_am.js';
import { tay, xuong } from './tu_the.js';
import { chayDoVui } from './do_vui.js';
import { initAnhChung } from './anh_chung.js';
import { taoYT, docSuno, tenSuno, docSC, hoiSC } from './sk_yt.js';
import { initChung, linkChung, taoTheo } from './sk_chung.js';
import { taoNhomNhay, loaiNhip, doanNhip, NHIP } from './nhom_nhay.js';
import { coTab, coMic, xinTieng, ngheNhip } from './do_nhip.js';
import { taoDem } from './ca_dem.js';
import { taoDenToa, MAN } from './den_toa.js';
import { taoKhoi, KIEU_KHOI } from './khoi.js';
import { initPhim, docDs, linkDs, moLink, gonLink, tenYT, maCa, docCa } from './sk_phim.js';

const M = 39.37, RAD = Math.PI / 180;
export const CHO = { toi: [-172, 890, 40], mc: [-282, 716, 40], doi: [[-236, 548, 40], [-204, 474, 40], [-204, 964, 40]], non: [-172, 732, 40], phong: { x: -79, y0: 478, y1: 850, z0: 42, z1: 251 },
  man: { x: -84, y0: 480, y1: 848, z0: 65, z1: 272 },
  manCao: { x: -84, y0: 578, y1: 848, z0: 120, z1: 272 },
  // anh LE (29/12/2026) : ba chỗ khác để chọn. manTren : màn lớn đứng trên bảng « Tiên học lễ » ; manKin : màn choán hết mặt sân khấu, hình ở giữa, hai bên là đèn LED chạy theo nhịp
  manTren: { x: -360, y0: 394, y1: 1104, z0: 400, z1: 799 }, manKin: { x: -345, y0: 548, y1: 973, z0: 56, z1: 295 }, tuong: { x: -342, y0: 396, y1: 1125, z0: 40, z1: 297 },
  manXa: { x: 9679, y: 1225, z: 7006, rong: 9500, huong: -14, cui: 15 },
  manPhong: { x: -84, y0: 396, y1: 1102, z0: 118, z1: 515 } };   // manPhong : bỏ mái che, màn thật to đứng ở chỗ tấm phông, chân vừa trên đầu nhóm nhảy   // màn chiếu video : rộng bằng tấm phông, chân vừa trên đầu khán giả ngồi

export function initSanKhau(ctx) {
  const { scene, camera, H2T, P, EXT, AV, sun, hemi, trace, MOBILE, troiToi, camPos } = ctx, $ = id => document.getElementById(id);
  const REG = { khan: MOBILE ? 120 : 260, giong: true, voTay: true, lap: false, loaMan: true, man: 'san', bpm: 118, nhay: MOBILE ? 4 : 8, phao: true, toa: 'tuDong', khoi: 'san', khoiPhao: true, chu: {} };
  try { Object.assign(REG, JSON.parse(localStorage.getItem('lycee-sankhau') || '{}')); } catch {}
  const CHI = !!window.__chi;   // link chỉ xem ca nhạc (?ca=…&chi=1) : chỉ nghe, nhìn, đi lại trong sân ; không ghi cài đặt của máy này
  const luu = () => { if (CHI) return; try { localStorage.setItem('lycee-sankhau', JSON.stringify(REG)); } catch {} };
  let ct = null, k = 0, kDich = 0, kg = null, nhom = null, V = null, phong = null, tg = 0, manHinh = 0, dangTai = null, video = null, yt = null, luot = 0, AC = null, CH = null, khach = null, nguon = null, hinh = null, loiMc = [0, ''], chuKhach = null, dangChoi = false, truocKhi = null;   // truocKhi : chỗ đứng trước khi vào chương trình ; dangChoi : khách ngồi ghế thi gameshow ; khach : uid người mở (khi mình là người xem) ; nguon : link đang chiếu ; hinh : hình cuối trên phông
  const nguoi = [], cho_ = [], den = { kieu: 'thuong', t: 0, nhay: 0 };

  // ================= dựng sân khấu =================
  const uTroi = { value: new THREE.Color(0.6, 0.6, 0.62) };
  const RA = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
  function dung() {
    nhom = new THREE.Group(); nhom.name = 'sanKhau'; nhom.visible = false; scene.add(nhom); V = {};
    const pos = [], nor = [], col = [], sang = [], c = new THREE.Color();
    const hop = (x0, y0, z0, x1, y1, z1, mau, sg = 0) => { const b = new THREE.BoxGeometry(Math.abs(x1 - x0), Math.abs(z1 - z0), Math.abs(y1 - y0)).toNonIndexed(), o = H2T((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); c.set(mau);
      for (let i = 0; i < 36; i++) { const q = b.attributes.position, n = b.attributes.normal; pos.push(q.getX(i) + o.x, q.getY(i) + o.y, q.getZ(i) + o.z); nor.push(n.getX(i), n.getY(i), n.getZ(i)); col.push(c.r, c.g, c.b); sang.push(sg); } };
    const thanh = (a, b, r, mau) => { const p = H2T(...a), q = H2T(...b), g = new THREE.CylinderGeometry(r, r, p.distanceTo(q), 5, 1).toNonIndexed(); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), q.clone().sub(p).normalize())); g.translate((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2); c.set(mau);
      for (let i = 0; i < g.attributes.position.count; i++) { for (const [A, t] of [[pos, 'position'], [nor, 'normal']]) A.push(g.attributes[t].getX(i), g.attributes[t].getY(i), g.attributes[t].getZ(i)); col.push(c.r, c.g, c.b); sang.push(0); } };
    // mái che : diềm phía trước, tấm lợp gợn sóng, khung thép
    hop(-352, 394, 298, -343, 1127, 370, '#93a7aa'); hop(-354, 394, 366, -341, 1127, 372, '#6f8184'); hop(-354, 394, 296, -341, 1127, 301, '#6f8184');
    for (let y = 394; y < 1124; y += 9) hop(-343, y, 316 + (((y - 394) / 9) % 2 ? 2.5 : 0), -62, Math.min(1127, y + 9), 319 + (((y - 394) / 9) % 2 ? 2.5 : 0), ((y - 394) / 9) % 2 ? '#7f8c90' : '#6c797d');
    for (const y of [400, 520, 640, 760, 880, 1000, 1120]) hop(-343, y - 2, 308, -64, y + 2, 316, '#5b666a');
    // giàn đèn : ba dầm lưới
    for (const x of [-326, -214, -104]) { for (const [dx, dz] of [[-5, 0], [5, 0], [0, 9]]) thanh([x + dx, 398, 284 + dz], [x + dx, 1122, 284 + dz], 1.1, '#c5cdd2'); for (let y = 398, i = 0; y < 1118; y += 24, i++) { thanh([x - 5, y, 284], [x + 5, y + 24, 284], .55, '#aab3b8'); thanh([x + (i % 2 ? 5 : -5), y, 284], [x, y + 24, 293], .55, '#aab3b8'); } for (const y of [400, 640, 880, 1120]) thanh([x, y, 293], [x, y, 312], .8, '#5b666a'); }
    const HET_MAI = pos.length;   // tới đây là mái che : tách riêng để cất được (màn hình ở chỗ tấm phông)
    // khung phông, loa, loa kiểm âm, bàn phủ khăn, chậu hoa
    const F = CHO.phong; for (const y of [F.y0 - 3, F.y1 + 3, 930]) thanh([F.x + 3, y, 40], [F.x + 3, y, F.z1 + 3], 1.6, '#30363c'); thanh([F.x + 3, F.y0 - 3, F.z1 + 3], [F.x + 3, 930, F.z1 + 3], 1.6, '#30363c');
    for (const y of [432, 1062]) { hop(-330, y - 13, 40, -304, y + 13, 118, '#15171a'); for (const z of [58, 82, 104]) hop(-331, y - 8, z - (z > 100 ? 4 : 9), -330, y + 8, z + (z > 100 ? 4 : 9), '#2c3036'); }
    for (const y of [640, 800]) hop(-338, y - 11, 40, -322, y + 11, 50, '#1a1c20');
    hop(-150, 968, 40, -122, 1044, 68, '#d9e4f3'); hop(-151, 967, 68, -121, 1045, 69.5, '#f4f7fc'); for (let y = 972; y < 1042; y += 9) for (let z = 44; z < 66; z += 8) hop(-150.6, y, z, -150, y + 4, z + 4, '#d46a78');
    for (const [y, m] of [[985, '#ffd23c'], [1006, '#ff6f91'], [1027, '#ffffff']]) { hop(-139, y - 4, 69, -131, y + 4, 77, '#2f6fae'); for (let i = 0; i < 9; i++) hop(-138 + (i * 5 % 9) - 2, y - 7 + (i * 7 % 13), 79 + (i * 3 % 8), -136 + (i * 5 % 9) + 1, y - 4 + (i * 7 % 13), 82 + (i * 3 % 8), i % 3 ? m : '#3c8a4a'); }
    const khoi = (a, b) => { const g = new THREE.BufferGeometry(); for (const [t, A, n] of [['position', pos, 3], ['normal', nor, 3], ['mau', col, 3], ['sang', sang, 1]]) g.setAttribute(t, new THREE.Float32BufferAttribute(A.slice(a / 3 * n, b / 3 * n), n)); return g; };
    const HET = pos.length;   // sau đây là đồ chỉ dùng khi bỏ mái : hai trụ đèn hai bên, chân màn
    for (const y of [402, 1096]) { for (const [dx, dy] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) thanh([-330 + dx, y + dy, 40], [-330 + dx, y + dy, 292], 1.1, '#c5cdd2'); for (let z = 40, i = 0; z < 290; z += 21, i++) for (const d of [-5, 5]) { thanh([-330 + d, y - 5, i % 2 ? z : z + 21], [-330 + d, y + 5, i % 2 ? z + 21 : z], .55, '#aab3b8'); thanh([-335, y + d, z], [-325, y + d, z + 21], .55, '#aab3b8'); } }
    { const M = CHO.manPhong; hop(M.x + 1, M.y0, 40, M.x + 12, M.y1, M.z0 - 3, '#0c0e14'); for (const y of [M.y0 + 60, (M.y0 + M.y1) / 2, M.y1 - 60]) hop(M.x + 4, y - 6, 40, M.x + 16, y + 6, M.z1, '#1b1e24'); }
    V.matKhoi = new THREE.ShaderMaterial({ uniforms: { uTroi, ...DEN }, vertexShader: 'attribute vec3 mau; attribute float sang; varying vec3 vN, vW, vM; varying float vS; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vM = mau; vS = sang; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: '#include <common>\n' + DEN_GLSL + 'uniform vec3 uTroi; varying vec3 vN, vW, vM; varying float vS; void main() { vec3 n = normalize(vN); gl_FragColor = vec4(vM * (uTroi * (.72 + .28 * n.y) + denSK(vW, n) * .8 + vS), 1.0);' + RA + '}' }); ctx.patchPost(V.matKhoi);
    nhom.add(new THREE.Mesh(khoi(HET_MAI, HET), V.matKhoi), V.mai = new THREE.Mesh(khoi(0, HET_MAI), V.matKhoi), V.khongMai = new THREE.Mesh(khoi(HET, pos.length), V.matKhoi)); V.khongMai.visible = false;
    // mặt phẳng có ảnh, nhận đèn (chữ mái, phông) hoặc tự sáng (màn hình)
    const tam = (w, h, tex, x, y, z) => { const m = new THREE.ShaderMaterial({ uniforms: { uTroi, map: { value: tex }, uMan: { value: 0 }, uVai: { value: 0 }, uSang: { value: 1 }, ...DEN }, vertexShader: 'varying vec2 vUv; varying vec3 vW; void main() { vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: '#include <common>\n' + DEN_GLSL + 'uniform sampler2D map; uniform vec3 uTroi; uniform float uMan, uVai, uSang; varying vec2 vUv; varying vec3 vW; void main() { vec3 c = texture2D(map, vUv).rgb; if (uVai > .5) c = vec3(.008, .0105, .138) * (.74 + .2 * sin(vUv.x * 66.0) + .12 * sin(vUv.x * 168.0 + 1.0)); gl_FragColor = vec4(c * mix(uTroi * 1.15 * uSang + denSK(vW, vec3(-1.0, 0.0, 0.0)) * .75, vec3(1.25), uMan), 1.0);' + RA + '}' }); ctx.patchPost(m);
      const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.rotation.y = -Math.PI / 2; o.position.copy(H2T(x, y, z)); nhom.add(o); return o; };
    { const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 180; const q = cv.getContext('2d'); q.fillStyle = '#93a7aa'; q.fillRect(0, 0, 2048, 180); for (let i = 0; i < 60; i++) { q.fillStyle = `rgba(${i % 2 ? '255,255,255' : '40,60,60'},.03)`; q.fillRect((i * 331) % 2048, 0, 30 + i % 40, 180); }
      const ve = () => { q.font = '800 128px "Be Vietnam Pro", system-ui, sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; const t = 'TIÊN HỌC LỄ - HẬU HỌC VĂN', s = Math.min(1, 1780 / q.measureText(t).width); q.save(); q.translate(1024, 100); q.scale(s, 1); q.fillStyle = 'rgba(30,20,20,.55)'; q.fillText(t, 5, 6); q.fillStyle = '#c4161c'; q.fillText(t, 0, 0); q.restore(); };
      ve(); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; V.chu = tam(733, 64, tx, -352.6, 760.5, 334); V.chu.material.uniforms.uSang.value = 2.1; document.fonts?.load('800 60px "Be Vietnam Pro"', 'ỄẬ').then(() => { q.fillStyle = '#93a7aa'; q.fillRect(0, 0, 2048, 180); ve(); tx.needsUpdate = true; phongMac(); }).catch(() => {}); }
    phong = taoPhong(THREE); for (const f of ['phong', 'hoi', 'oChu', 'diem', 'chu']) { const g = phong[f]; phong[f] = (...a) => { if (f === 'chu' && ct === 'canhac' && !trenMan()) return ctx.indice(a.filter(Boolean).join('. '), 3000); hinh = [f, a]; return g(...a); }; }   // nhớ hình cuối để gửi cho người xem
    V.phong = tam(F.y1 - F.y0, F.z1 - F.z0, phong.tex, F.x, (F.y0 + F.y1) / 2, (F.z0 + F.z1) / 2);
    // màn chiếu video : treo trước tấm phông, chỉ hiện ở chương trình chiếu video
    { const m = CHO.man, w = m.y1 - m.y0, h = m.z1 - m.z0; V.man = tam(w, h, phong.tex, m.x, (m.y0 + m.y1) / 2, (m.z0 + m.z1) / 2); V.man.material.uniforms.uMan.value = 1;
      const den = new THREE.MeshBasicMaterial({ color: 0x07080a }), them = (a, b, c, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), den); o.position.copy(H2T(x, y, z).sub(V.man.position)).applyQuaternion(V.man.quaternion.clone().invert()); o.quaternion.copy(V.man.quaternion).invert(); V.man.add(o); return o; };
      them(2, h + 6, w + 6, m.x + 1.6, (m.y0 + m.y1) / 2, (m.z0 + m.z1) / 2); for (const y of [m.y0 + 40, m.y1 - 40]) V.day = [...(V.day || []), them(1, 18, 1, m.x + 1.6, y, m.z1 + 11)]; V.man.visible = false;
      // lỗ trong suốt đúng chỗ màn hình, để thấy video YouTube nằm dưới khung hình 3D (sk_yt.js : datSau)
      V.lo = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ blending: THREE.NoBlending, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -250 /* mép các khối ngay sau màn hình không lọt chấm đen */, vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'void main() { gl_FragColor = vec4(0.0); }' })); V.lo.position.z = 1; V.lo.visible = false; V.man.add(V.lo);
      // trình duyệt bỏ hết ánh sáng ở điểm ảnh có alpha 0 (thấy trên máy anh LE) : vẽ xong tất cả thì chép lại vùng màn hình, rồi đặt alpha = độ sáng của tia đèn, khói đi qua trước lỗ
      const uA = { t: { value: null } }, gA = new THREE.Vector4(), pA = [[-1, -1], [1, -1], [-1, 1], [1, 1]]; let tA = null;
      const sua = new THREE.Mesh(V.lo.geometry, new THREE.ShaderMaterial({ uniforms: uA, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.ZeroFactor, vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'uniform sampler2D t; void main() { vec4 c = texelFetch(t, ivec2(gl_FragCoord.xy), 0); gl_FragColor = vec4(0.0, 0.0, 0.0, max(c.a, max(c.r, max(c.g, c.b)))); }' })); sua.renderOrder = 1e6; V.lo.add(sua);
      sua.onBeforeRender = (r, _, cam) => { if (r.getRenderTarget()) return;   // hồ phản chiếu : không cần
        const gl = r.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight; if (tA?.image.width !== W || tA.image.height !== H) { tA?.dispose(); tA = uA.t.value = new THREE.FramebufferTexture(W, H); tA.minFilter = tA.magFilter = THREE.NearestFilter; r.initTexture(tA); }
        r.getCurrentViewport(gA); let x0 = 1, x1 = -1, y0 = 1, y1 = -1; for (const [a, b] of pA) { const q = new THREE.Vector4(a * w / 2, b * h / 2, 0, 1).applyMatrix4(sua.matrixWorld).applyMatrix4(cam.matrixWorldInverse).applyMatrix4(cam.projectionMatrix); if (q.w <= 0) { x0 = y0 = -1; x1 = y1 = 1; break; } x0 = Math.min(x0, q.x / q.w); x1 = Math.max(x1, q.x / q.w); y0 = Math.min(y0, q.y / q.w); y1 = Math.max(y1, q.y / q.w); }
        const X = v => Math.max(0, Math.min(W, gA.x + (v + 1) / 2 * gA.z)), Y = v => Math.max(0, Math.min(H, gA.y + (v + 1) / 2 * gA.w)), a = Math.floor(X(x0)), b = Math.floor(Y(y0)), c = Math.ceil(X(x1)) - a, d = Math.ceil(Y(y1)) - b;
        if (c > 0 && d > 0) { r.state.activeTexture(gl.TEXTURE0); r.state.bindTexture(gl.TEXTURE_2D, r.properties.get(tA).__webglTexture); gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, a, b, a, b, c, d); r.state.unbindTexture(); }
      };
      // trụ đỡ cho màn ở trên cao, và tường LED cho màn choán hết sân khấu
      const T = CHO.manTren, L = CHO.tuong; V.tru = new THREE.Group(); V.tru.visible = false; nhom.add(V.tru); const cot = (y0, y1, z0, z1) => { const o = new THREE.Mesh(new THREE.BoxGeometry(6, z1 - z0, y1 - y0), den); o.position.copy(H2T(T.x + 7, (y0 + y1) / 2, (z0 + z1) / 2)); V.tru.add(o); };
      for (const y of [T.y0 + 60, (T.y0 + T.y1) / 2, T.y1 - 60]) cot(y - 5, y + 5, 368, T.z1); for (const z of [T.z0 + 90, T.z1 - 90]) cot(T.y0 + 20, T.y1 - 20, z - 4, z + 4);
      V.tuong = new THREE.Mesh(new THREE.PlaneGeometry(L.y1 - L.y0, L.z1 - L.z0), new THREE.ShaderMaterial({ uniforms: { uNhip: { value: 0 }, uC: { value: 1 } }, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: `#include <common>
          uniform float uNhip, uC; varying vec2 vUv; void main() { vec2 o = vUv * vec2(72.0, 25.0), i = floor(o), f = abs(fract(o) - .5); float n = uNhip * 1.5708, dap = exp(-fract(uNhip) * 3.0);
          float cao = 25.0 * (.16 + .2 * dap + .3 * abs(sin(i.x * 1.7 + n) * sin(i.x * .43 - n * .5))), sang = step(i.y, cao) * smoothstep(.46, .34, max(f.x, f.y));
          vec3 m = .55 + .45 * cos(6.2832 * (vUv.x * .8 + uNhip * .03 + vec3(0.0, .33, .67))); gl_FragColor = vec4(vec3(.006, .007, .012) + m * sang * (.35 + .65 * i.y / 25.0) * uC, 1.0);` + RA + '}' }));
      ctx.patchPost(V.tuong.material); V.tuong.rotation.y = -Math.PI / 2; V.tuong.position.copy(H2T(L.x, (L.y0 + L.y1) / 2, (L.z0 + L.z1) / 2)); V.tuong.visible = false; nhom.add(V.tuong); }
    { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 704; const q = cv.getContext('2d'); const ve = () => { for (let x = 0; x < 256; x += 3) { q.fillStyle = `rgb(${184 + 16 * Math.sin(x * .12)},${22 + 5 * Math.sin(x * .12)},26)`; q.fillRect(x, 0, 3, 704); } q.fillStyle = '#ffe9c0'; q.textAlign = 'center'; q.font = '700 54px "Dancing Script", cursive'; ['Tuổi trẻ', 'học', 'đường'].forEach((t, i) => q.fillText(t, 128 + (i - 1) * 14, 80 + i * 66)); q.fillStyle = '#ffd23c'; q.font = '800 34px "Be Vietnam Pro", sans-serif'; ['RÈN ĐỨC', 'LUYỆN TÀI', 'LẬP THÂN', 'LẬP NGHIỆP'].forEach((t, i) => q.fillText(t, 118 + i * 5, 330 + i * 92)); };
      ve(); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; V.lua = tam(76, 209, tx, F.x, 890, 146.5); document.fonts?.load('700 40px "Dancing Script"', 'ổẻ').then(() => { ve(); tx.needsUpdate = true; }).catch(() => {}); }
    // đèn rọi xoay được
    V.dauMai = Array.from({ length: SO_DEN }, (_, i) => H2T(i < 4 ? -326 : -214, [470, 650, 870, 1050, 560, 960][i], 274)); V.dauTru = V.dauMai.map((_, i) => H2T(-338, i % 2 ? 1096 : 402, 284 - 44 * (i >> 1))); V.dau = V.dauMai.map(d => d.clone());
    const than = new THREE.InstancedMesh(new THREE.CylinderGeometry(5.5, 7, 17, 10).rotateX(Math.PI / 2).translate(0, 0, -3), new THREE.MeshLambertMaterial({ color: 0x24272c }), SO_DEN); than.frustumCulled = false; nhom.add(than); V.than = than;
    const cone = new THREE.CylinderGeometry(1, 0.035, 1, 28, 1, true).translate(0, 0.5, 0).rotateX(Math.PI / 2);
    V.chum = new THREE.InstancedMesh(cone, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: 'varying float vT, vX; varying vec3 vN, vV, vC; void main() { vT = position.z; vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); mat3 q = mat3(instanceMatrix); vN = normalize(q[0] / dot(q[0], q[0]) * position.x + q[1] / dot(q[1], q[1]) * position.y); vV = normalize(cameraPosition - w.xyz); vX = smoothstep(70.0, 330.0, distance(cameraPosition, w.xyz)); vC = instanceColor; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: 'varying float vT, vX; varying vec3 vN, vV, vC; void main() { float a = vX * pow(abs(dot(normalize(vN), normalize(vV))), 2.2) * pow(1.0 - vT, 1.6) * smoothstep(0.0, .02, vT); gl_FragColor = vec4(vC * a * .17, 1.0); }' }), SO_DEN); V.chum.frustumCulled = false; V.chum.renderOrder = 4; V.chum.setColorAt(0, new THREE.Color(1, 1, 1)); nhom.add(V.chum);
    // bóng đèn màu : viền bảng chữ, dãy đèn PAR trên giàn, quầng sáng của đèn rọi
    const B = []; for (let i = 0; i <= 74; i++) { const y = 398 + i * 9.8; B.push([-355, y, 371, 0, i], [-355, y, 297, 0, i + 37]); } for (let i = 1; i < 8; i++) for (const y of [397, 1124]) B.push([-355, y, 297 + i * 9.25, 0, i]);
    for (let i = 0; i < 16; i++) B.push([-326, 430 + i * 44, 279, 1, i]); for (let i = 0; i < 16; i++) B.push([-104, 430 + i * 44, 279, 1, i + 5]); for (const d of V.dau) B.push([d.x, -d.z, d.y, 2, B.length]);
    const bp = new Float32Array(B.length * 3), bk = new Float32Array(B.length * 2); B.forEach((b, i) => { H2T(b[0], b[1], b[2]).toArray(bp, i * 3); bk[i * 2] = b[3]; bk[i * 2 + 1] = b[4]; });
    const gb = new THREE.BufferGeometry(); gb.setAttribute('position', new THREE.BufferAttribute(bp, 3)); gb.setAttribute('loai', new THREE.BufferAttribute(bk, 2));
    V.uB = { uT: { value: 0 }, uNhip: { value: 0 }, uMau: { value: 0 }, uC: { value: 1 }, uH: { value: innerHeight }, uDen: DEN.uSkM };
    V.bong = new THREE.Points(gb, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: V.uB,
      vertexShader: `uniform float uT, uNhip, uMau, uC, uH; uniform vec3 uDen[${SO_DEN}]; attribute vec2 loai; varying vec3 vC; vec3 hue(float h) { return clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0); }
        void main() { vec4 v = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * v; float s;
          if (loai.x < .5) { float c = mod(loai.y - floor(uT * 5.0), 3.0) < .5 ? 1.0 : .3; vC = mix(vec3(1.0, .72, .3), hue(loai.y * .04 + uT * .1), uMau) * c; s = 5.0; }
          else if (loai.x < 1.5) { float b = floor(uNhip), on = mod(loai.y + b, 2.0) < .5 ? 1.0 : .25; vC = mix(vec3(1.0, .8, .5) * .5, hue(fract(loai.y * .125 + b * .19)) * on * 1.4, uMau); s = 15.0; }
          else { vC = vec3(1.0); for (int i = 0; i < ${SO_DEN}; i++) if (abs(loai.y - float(${B.length - SO_DEN} + i)) < .5) vC = uDen[i] * .3; s = 26.0; }
          vC *= uC; gl_PointSize = clamp(s * uH * projectionMatrix[1][1] / -v.z * .5, 1.5, 120.0); }`,
      fragmentShader: 'varying vec3 vC; void main() { float r = length(gl_PointCoord - .5) * 2.0; gl_FragColor = vec4((vC + exp(-r * r * 60.0) * length(vC) * .6) * max(0.0, exp(-r * r * 9.0) - .01), 1.0); }' })); V.bong.frustumCulled = false; V.bong.renderOrder = 5; nhom.add(V.bong); V.soBong = B.length - SO_DEN; V.bongMai = gb.attributes.position.array.slice();
  }

  // khán giả : hàng ghế ngoài sân, chừa lối đi giữa, chừa cột cờ
  function xepKhan() {
    if (!kg) return; const ds = [], n = +REG.khan; xGhe = -452 - Math.max(0, Math.min(24, Math.ceil(n / 26)) - 1) * 35;   // hàng ghế cuối : các bạn đứng xếp ngay phía sau
    if (!n) { kg.xep([]); return; }
    const tam = H2T(-230, 740, 22);
    for (let r = 0; r < 24 && ds.length < n; r++) for (let j = 0; j < 27 && ds.length < n; j++) {
      const s = (j % 2 ? 1 : -1) * Math.ceil(j / 2), y = 755 + s * 24.5 + Math.sign(s) * 14 + Math.sin(r * 7 + j * 3) * 3, x = -452 - r * 35 + Math.cos(r * 5 + j * 11) * 3;
      if (!s || y < 418 || y > 1088) continue; const p = H2T(x, y, 22); ds.push({ p, yaw: Math.atan2(-(tam.z - p.z), tam.x - p.x) });
    }
    kg.xep(ds);
  }

  // ================= diễn viên (người dẫn, thí sinh, ca sĩ) =================
  function themNguoi(cfg, cho, yaw, o = {}) {
    const p = ctx.construire(AV.lib, cfg, { unite: ctx.UNITE }), n = { p, os: xuong(p.objet), cho: [...cho], yaw, yawDich: yaw, noi: 0, vui: 0, mic: null, t: Math.random() * 9, vai: 'dung', h: cfg.taille || 1.65, ...o };
    p.objet.userData.perso = true; p.objet.position.copy(H2T(...cho)); p.objet.rotation.y = yaw * RAD; scene.add(p.objet);
    if (o.coMic) { n.mic = new THREE.Mesh(new THREE.CylinderGeometry(.9, .55, 8, 8), new THREE.MeshLambertMaterial({ color: 0x181a1e })); const d = new THREE.Mesh(new THREE.SphereGeometry(1.35, 10, 8), new THREE.MeshLambertMaterial({ color: 0x8a9096 })); d.position.y = 4.6; n.mic.add(d); scene.add(n.mic); }
    nguoi.push(n); return n;
  }
  function boNguoi(n) { scene.remove(n.p.objet); n.p.libere(); if (n.mic) scene.remove(n.mic); const i = nguoi.indexOf(n); if (i >= 0) nguoi.splice(i, 1); }
  const _v = new THREE.Vector3(), _w = new THREE.Vector3();
  function dienXuat(n, dt) {
    if (n.nhay) return nhayMua(n, dt);
    n.t += dt; const o = n.p.objet, os = n.os, t = n.t; let d = ((n.yawDich - n.yaw + 540) % 360) - 180; n.yaw += d * Math.min(1, dt * 4); o.rotation.y = n.yaw * RAD; o.position.copy(H2T(...n.cho)); n.p.maj(dt, 0); o.updateMatrixWorld(true);
    n.noiK = (n.noiK || 0) + ((n.noi > 0 ? 1 : 0) - (n.noiK || 0)) * Math.min(1, dt * 5); n.noi -= dt; n.vuiK = (n.vuiK || 0) + ((n.vui > 0 ? 1 : 0) - (n.vuiK || 0)) * Math.min(1, dt * 7); n.vui -= dt;
    if (n.coMic) { tay(o, os, 'R', [.42, -1, -.08], [.42, 1, -.5]); const a = n.noiK; tay(o, os, 'L', [.3 * a + .05, -1, .12 + .18 * a], [.1 + .85 * a, -.9 + (.95 + .28 * Math.sin(t * 2.3)) * a, -.12 + (.3 + .25 * Math.sin(t * 1.7)) * a]); }
    if (n.vuiK > .02) for (const c of ['L', 'R']) if (!(c === 'R' && n.coMic)) tay(o, os, c, [.2, .85, .5], [.05, 1, .1 + .12 * Math.sin(t * 9)], n.vuiK);
    if (n.mic) { o.updateMatrixWorld(true); os.R_Hand.getWorldPosition(_v); os.R_Forearm.getWorldPosition(_w); _w.sub(_v).normalize().negate(); const f = new THREE.Vector3(Math.cos(n.yaw * RAD), 0, -Math.sin(n.yaw * RAD)); _w.set(0, 1, 0).addScaledVector(f, -.45).normalize(); n.mic.position.copy(_v).addScaledVector(_w, 2.5).addScaledVector(f, 2.2); n.mic.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), _w); }
  }

  // ================= đồng hồ, lời dẫn =================
  class Dung extends Error {}
  const cho = s => { const l = luot; return new Promise((ok, ko) => cho_.push({ den: tg + s, ok, ko, l })); };
  const kiem = l => { if (l !== luot) throw new Dung(); };
  let giongVi = null; const timGiong = () => { giongVi = window.speechSynthesis?.getVoices?.().find(v => /^vi/i.test(v.lang)) || null; }; try { timGiong(); speechSynthesis.addEventListener('voiceschanged', timGiong); } catch {}
  let bo = null;   // bấm « Tiếp » để bỏ qua lời dẫn
  async function noi(cau, { mc = V.mc, cho: doi = true, den: huong = null } = {}) {
    loiMc = [loiMc[0] + 1, cau]; const l = luot, giay = Math.max(1.8, cau.length * .062); $('skNoi').textContent = cau; if (mc) { mc.noi = giay; if (huong != null) mc.yawDich = huong; }
    let xongGiong = true;
    if (REG.giong && giongVi && window.speechSynthesis) { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(cau.replace(/[«»]/g, '')); u.voice = giongVi; u.lang = 'vi-VN'; u.rate = 1.08; xongGiong = false; u.onend = u.onerror = () => { xongGiong = true; }; speechSynthesis.speak(u); }
    if (!doi) return; $('skTiep').style.display = ''; let qua = false; bo = () => { qua = true; }; const t0 = tg;
    try { while (!qua && (tg - t0 < giay || (!xongGiong && tg - t0 < giay * 2.2))) { await cho(.05); kiem(l); } } finally { bo = null; $('skTiep').style.display = 'none'; if (qua && REG.giong) window.speechSynthesis?.cancel(); }
    if (mc) mc.noi = 0;
  }
  const khan = { vo(giay = 3, muc = 1) { if (!kg) return; kg.DICH.vo = muc; if (ct !== 'canhac') AM.voTay(giay, .22 + .3 * muc); cho(giay).then(() => { if (kg) kg.DICH.vo = 0; }, () => {}); }, reo(giay = 2.4, muc = .55) { if (!kg) return; kg.DICH.gio = muc; if (ct !== 'canhac') AM.reo(giay, .1 + .1 * muc); this.vo(giay + 1, 1); cho(giay).then(() => { kg.DICH.gio = 0; }, () => {}); }, tiec() { AM.tiec(); } };

  // ================= ánh sáng từng khung hình =================
  const _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _z = new THREE.Vector3(0, 0, 1), _d = new THREE.Vector3(), _s = new THREE.Vector3(), mau = new THREE.Color(), mau2 = new THREE.Color(), dich = Array.from({ length: SO_DEN }, () => H2T(-200, 760, 40));
  den.nhip = 0;
  const bpmNay = () => { const b = khach && +CH.trangThai()?.bpm; return b >= 40 && b <= 200 ? b : REG.bpm; };
  function chinhDen(dt) {
    den.t += dt; den.nhay = Math.max(0, den.nhay - dt * 1.4); const t = den.t, KI = den.kieu;
    const bpm = bpmNay(); den.nhip += dt * bpm / 60; const nh = den.nhip, dap = Math.exp(-(nh % 1) * 3.2), dem = Math.floor(nh);
    const nhacOn = KI === 'nhac';
    for (let i = 0; i < SO_DEN; i++) {
      let x, y, z = 40, sm = 6, manh = 3.2, rong = .955;
      if (nhacOn) { const f = Math.floor(nh / 16) % 3, a = nh * .39 + i * 1.05; sm = 4;
        if (f === 0) { x = -230 + 120 * Math.sin(a); y = 760 + 300 * Math.sin(a * .7 + i); } else if (f === 1) { x = -640 + 260 * Math.sin(a * .8 + i); y = 760 + 330 * Math.cos(a * .6 + i * 2); z = 60; } else { x = i % 2 ? -560 : -180; y = 760 + (i - 2.5) * 120 + 140 * Math.sin(nh * .5); }
        mau.setHSL((dem * .13 + i * .17) % 1, 1, .5); manh = 5.2 * (.45 + .55 * (i % 2 === dem % 2 ? dap : .35)); rong = .97; }
      else if (KI === 'hoi') { [x, y] = i < 2 ? [CHO.toi[0], CHO.toi[1]] : i < 4 ? [-222, 512] : [-172, 700]; mau.setHSL(.62, .75, .62); manh = (i < 4 ? 3 : 1.5) * (.85 + .15 * Math.sin(t * 5)); if (i === 5) { [x, y] = CHO.mc; mau.setRGB(1, .85, .65); manh = 2.6; } }
      else if (KI === 'dung' || KI === 'thang') { x = -220 + 150 * Math.sin(t * 1.9 + i); y = 760 + 280 * Math.sin(t * 1.3 + i * 1.7); mau.setHSL(KI === 'dung' ? .1 + .25 * ((i + dem) % 2) : (t * .15 + i * .17) % 1, .95, .55); manh = 4.2; }
      else if (KI === 'phim') { [x, y] = [-250 - 40 * (i % 2), i % 2 ? 960 : 420]; mau.setRGB(.5, .6, 1); manh = .9; }   // tắt bớt đèn cho dễ xem phim
      else if (KI === 'sai') { [x, y] = i < 3 ? CHO.toi : CHO.mc; mau.setRGB(1, .3, .22); manh = 1.5; }
      else if (KI === 'quay') { [x, y] = i < 3 ? CHO.non : [-300 + 80 * Math.sin(t + i), 760 + 250 * Math.sin(t * .8 + i * 2)]; mau.setHSL((t * .1 + i * .16) % 1, .8, .6); manh = i < 3 ? 2.2 : 3; }
      else { [x, y] = [CHO.toi, CHO.mc, CHO.doi[0], [-200, 760], [-120, 620], [-120, 930]][i]; mau.setRGB(...(i < 4 ? [1, .84, .62] : i === 4 ? [.45, .55, 1] : [1, .45, .7])); manh = i < 3 ? 2.9 : 2.2; rong = .93; if (KI === 'le') mau.setRGB(1, .86, .68); }
      _d.set(x, z, -y); dich[i].lerp(_d, Math.min(1, dt * sm)); const p = V.dau[i], h = DEN.uSkH.value[i].copy(dich[i]).sub(p); const L = h.length() * 1.06; h.normalize(); DEN.uSkP.value[i].copy(p); DEN.uSkG.value[i] = rong;
      DEN.uSkM.value[i].lerp(mau.multiplyScalar(manh * k), Math.min(1, dt * (nhacOn ? 18 : 6)));
      const R = L * Math.tan(Math.acos(rong)) * .9; _q.setFromUnitVectors(_z, h); _m.compose(p, _q, _s.set(R, R, L)); V.chum.setMatrixAt(i, _m); V.chum.setColorAt(i, DEN.uSkM.value[i]); _m.compose(p, _q, _s.set(1, 1, 1)); V.than.setMatrixAt(i, _m);
    }
    V.chum.instanceMatrix.needsUpdate = V.chum.instanceColor.needsUpdate = V.than.instanceMatrix.needsUpdate = true; V.chum.visible = k > .05;
    V.uB.uT.value = t; V.uB.uNhip.value = nh; V.uB.uMau.value += ((nhacOn || KI === 'thang' || KI === 'dung' ? 1 : 0) - V.uB.uMau.value) * Math.min(1, dt * 4); V.uB.uC.value = .15 + .85 * k; V.uB.uH.value = ctx.renderer.domElement.height;
    // nền sáng chung của sân khấu và khán giả
    uTroi.value.setRGB(.62, .62, .64).lerp(mau2.setRGB(.2, .17, .26), k); if (kg) { kg.U.uTroi.value.setRGB(.95, .95, .97).lerp(mau2.setRGB(.2, .17, .27), k); mau2.setRGB(0, 0, 0); for (const c of DEN.uSkM.value) mau2.add(c); mau2.multiplyScalar(.036 * k); mau2.r += .06 * k; mau2.g += .05 * k; mau2.b += .05 * k; kg.U.uHat.value.lerp(mau2, Math.min(1, dt * 10)); kg.U.uNhip.value = bpm / 120; }
    V.phong.material.uniforms.uMan.value += ((manNay && manNay !== 'troi' ? 0 : manHinh) - V.phong.material.uniforms.uMan.value) * Math.min(1, dt * 6);
  }
  // gọi sau sự kiện « frame » (mặt trời vừa được đặt lại) : đèn chiếu người đứng trên sân khấu
  let moiSang = false, hemiNgay = hemi.intensity;
  let sangAnh = 0;   // chụp ảnh ban ngày : 7 giờ sáng sân khấu nằm trong bóng râm → nâng sáng như máy ảnh
  const BANG = document.getElementsByClassName('mod'), coBang = () => { for (const m of BANG) if (m.style.display === 'grid') return true; return false; };   // đang mở một bảng (openModal)
  function anhSang() {
    if (yt) { yt.chiaDoi(ctx.vr.cb && coMay()); if (!ctx.vr.cb) yt.image(ctx.vr.on || coBang() || $('ov').style.display === 'grid'); } if (V?.lo) khoetLo();
    $('cbPhat').style.display = coMay() && nguon && (yt?.co || video) ? '' : 'none';
    AC?.sau(); const sa = ct === 'chup' && kDich === 0 ? 1 : 0;
    if (sa || sangAnh) { sangAnh = sa; ctx.LM.kI.value = ctx.FX.indirect * (1 - .66 * k) * (1 + .75 * sa * (1 - k)); uTroi.value.multiplyScalar(1 + .45 * sa * (1 - k)); hemi.intensity = hemiNgay * (1 + .55 * sa); if (!sa) hemi.intensity = hemiNgay; } else if (k <= 0) hemiNgay = hemi.intensity;
    if (k <= 0) { if (moiSang) { moiSang = false; sun.intensity = luuNang.i; sun.color.copy(luuNang.c); hemi.intensity = luuNang.h; hemi.color.copy(luuNang.hc); } return; }
    if (!moiSang) { moiSang = true; luuNang.i = sun.intensity; luuNang.c.copy(sun.color); luuNang.h = hemi.intensity; luuNang.hc.copy(hemi.color); }
    const M_ = DEN.uSkM.value; mau.setRGB(0, 0, 0); for (const c of M_) mau.add(c); const mx = Math.max(mau.r, mau.g, mau.b, .001); mau.multiplyScalar(1 / mx); mau.lerp(mau2.setRGB(1, .9, .78), den.kieu === 'nhac' ? .35 : .7);
    sun.intensity = luuNang.i * (1 - k) + k * 2.3; sun.color.copy(luuNang.c).lerp(mau, k); hemi.intensity = luuNang.h * (1 - k) + k * .75; hemi.color.copy(luuNang.hc).lerp(mau2.setRGB(.62, .6, .95), k);
    if (k > .5) sun.position.copy(sun.target.position).add(H2T(-1.3, .25, 1.7).multiplyScalar(1200));
  }
  const luuNang = { i: 1, c: new THREE.Color(), h: 1, hc: new THREE.Color() };

  // ================= vòng lặp =================
  let truoc = 0;
  function image(dt) {
    if (!ct && k <= 0) return;
    tg += dt; for (let i = cho_.length - 1; i >= 0; i--) { const c = cho_[i]; if (c.l !== luot) { cho_.splice(i, 1); c.ko(new Dung()); } else if (tg >= c.den) { cho_.splice(i, 1); c.ok(); } }
    k += Math.sign(kDich - k) * Math.min(Math.abs(kDich - k), dt / 1.8); troiToi(k);
    if (!ct && k <= 0) { nhom.visible = false; ctx.anCot(false); if (kg) kg.nhom.visible = false; return; }
    if (!nhom) return; capMan(); if (ct === 'canhac' && NN) { theoBai(); NN.image(dt, den.nhip, bpmNay()); }
    demCa(dt);
    chinhDen(dt); for (const n of nguoi) dienXuat(n, dt); hoaDem(); NHAC.bpm = bpmNay(); NHAC.image(); kg?.image(dt, camPos); V.trongVong?.(dt); AC?.image(dt);
    if (video && coMay() && !video.paused && video.readyState > 1 && !tepNhac) phong.video(video);
    if (may.kich) { may.t += dt; const u = Math.min(1, may.t / may.giay); may.kich(u); if (u >= 1) { may.kich = null; may.dat = null; may.xong?.(); } }
  }
  const may = { dat: null, kich: null, t: 0, giay: 0 };
  function moMan() {   // máy quay lướt từ sau khán giả lên sân khấu
    return new Promise(ok => { may.t = 0; may.giay = 6.5; may.xong = ok; may.kich = u => { const e = u * u * (3 - 2 * u); may.dat = { p: [-1080 + 640 * e, 800 - 60 * e, 210 - 95 * e], yaw: -4 + 6 * e, pitch: -3 + 5 * e }; }; may.kich(0); });
  }

  // ---------- ca nhạc : ca sĩ và nhóm nhảy, động tác của Tripo theo nhịp (nhom_nhay.js) ----------
  let NN = null; const _p = new THREE.Vector3(), _t = [new THREE.Vector3(), new THREE.Vector3()], _h = [new THREE.Vector3(), new THREE.Vector3()];
  function nhayMua(n, dt) {
    const o = n.p.objet, T = NN.tuThe(n.nhay, n.lech), q = o.rotation; q.y = n.yaw * RAD; n.p.chuoi(T.ds, dt);
    o.position.copy(H2T(...n.cho)).add(_p.set(T.x, 0, T.z).multiply(o.scale).applyQuaternion(o.quaternion)); o.updateMatrixWorld(true);
    if (!n.mic) return; const f = _w.set(0, 0, 1).applyQuaternion(o.quaternion);
    ['R', 'L'].forEach((c, i) => { const v = _t[i], h = _h[i]; n.os[c + '_Hand'].getWorldPosition(v); n.os.Head.getWorldPosition(h).addScaledVector(f, 5); h.y += 2;
      n.os[c + '_Forearm'].getWorldPosition(_v); _v.subVectors(v, _v).normalize(); v.addScaledVector(_v, 3.2); const xa = h.distanceTo(v); h.sub(v).normalize(); _v.y += .8; h.lerp(_v.normalize(), Math.min(1, Math.max(0, (xa - 16) / 10))).normalize(); });   // mic trong lòng bàn tay, gần mặt thì đầu mic hướng về miệng
    _t[0].lerp(_t[1], T.L); _h[0].lerp(_h[1], T.L).normalize(); n.mic.position.copy(_t[0]).addScaledVector(_h[0], 2.4).addScaledVector(f, 1); n.mic.quaternion.setFromUnitVectors(_v.set(0, 1, 0), _h[0]);
  }
  const CHO_NHAY = [[-205, -58], [-205, 58], [-150, -88], [-150, 88], [-150, -30], [-150, 30], [-205, -116], [-205, 116]];   // x, y so với giữa sân khấu
  function xepNhom() {
    for (const n of nguoi.filter(n => n.nhay && n !== V.mc)) boNguoi(n);
    for (let i = 0; i < REG.nhay; i++) {
      const [x, y] = CHO_NHAY[i], nu = (i >> 1) % 2 ? i % 2 : 1 - i % 2, c = nu ? ['fille', 'fille3', 'fille4'][(i >> 1) % 3] : ['garcon', 'garcon2', 'ban1', 'ban2', 'ban3', 'ban4', 'ban5'][(i * 3) % 7];   // v37 : nhiều người mẫu
      themNguoi({ corps: c, tete: c, haut: c, bas: c, chaussures: c, taille: nu ? 1.58 : 1.68, couleurs: { haut: nu ? ['#d5274a', '#e2a21f'][(i >> 2) % 2] : '#3f7fd6', bas: null, chaussures: null } }, [x, 755 + y, 40], 180, { nhay: nu ? 'nu' : 'nam', lech: Math.sin(i * 7.3) * .04 });
    }
    manNay = 0; gocMan = null;
  }
  // ---------- đêm ca nhạc (anh LE) : các bạn trên hành lang và thềm, đèn chiếu trời, pháo hoa trên hồ (ca_dem.js) ----------
  let DM = null, TOA = null, KH = null, demNay = false, kDem = 0, xGhe = -452;
  function demCa(dt) {
    const co = ct === 'canhac', HT = window.__game?.HT;
    if (HT && demNay !== (co && xGhe)) { demNay = co && xGhe; HT.demCa(co ? 'dong' : false, xGhe);   /* điện thoại cũng đông như máy tính (anh LE) */ }
    if (co && !DM) { DM = taoDem({ scene, H2T, nhe: MOBILE }); DM.bat = REG.phao; DM.khiNo = q => { KH?.no(q); if (!dangNghe) AM.phaoHoa(q.R / 2000, q.ten); }; }
    kDem += Math.sign((co ? 1 : 0) - kDem) * Math.min(Math.abs((co ? 1 : 0) - kDem), dt / 1.5);
    if (co && !TOA) { TOA = taoDenToa({ scene, H2T }); KH = taoKhoi({ scene, H2T, nhe: MOBILE }); theoMai(); }
    if (TOA) { TOA.kieu = (khach && REG.toa !== 'tat' && CH.trangThai()?.toa) || REG.toa; TOA.image(dt, den.nhip, Math.min(k, kDem), ctx.renderer.getDrawingBufferSize(_co).y); }
    if (DM) DM.image(dt, CH.gio() / 1000, den.nhip, Math.min(k, kDem), ctx.renderer.getDrawingBufferSize(_co).y); if (KH) { const xa = manNay && manNay !== 'troi' && kieuMan() === 'xa'; KH.mong += ((xa ? .12 : 1) - KH.mong) * Math.min(1, dt * 1.5); } if (KH) KH.image(dt, den.nhip, co ? REG.khoi : 'tat', co && REG.khoiPhao, DM.loe, Math.min(k, kDem)); if (co && HT?.kd) HT.kd.U.uNhip.value = bpmNay() / 120;
  }
  const _co = new THREE.Vector2(), _loe = new THREE.Color(), _tb = new THREE.Color();
  function hoaDem() { if (!DM?.nhom.visible) return; const l = _loe.copy(DM.loe).add(_tb.copy(TOA.tb).multiplyScalar(1.1)), t = DEN.uSkT.value; t.r += l.r * .3; t.g += l.g * .3; t.b += l.b * .3; if (kg) { const u = kg.U.uTroi.value; u.r += l.r * .16; u.g += l.g * .16; u.b += l.b * .16; } }   // pháo nổ thì cả trường hửng sáng theo màu
  const oHo = () => P.pos[0] > 1500;
  function veDem() { const a = $('skPhao'), b = $('skHo'), c = $('skToaK'), d = $('skKhoiP'); if (d) d.textContent = '💨 Khói pháo hoa: ' + (REG.khoiPhao ? 'bật' : 'tắt'); if (c) c.textContent = '🏫 Đèn tòa nhà: ' + (REG.toa === 'tat' ? 'tắt' : 'bật'); if (a) a.textContent = '🎆 Pháo hoa: ' + (REG.phao ? 'bật' : 'tắt'); if (b) b.textContent = oHo() ? '🎤 Về sân khấu' : '🌊 Ra bờ hồ ngắm'; }
  function nutDem() {
    const F = document.createDocumentFragment(), nut = (id, title, f) => { const b = document.createElement('button'); b.type = 'button'; b.id = id; b.title = title; b.addEventListener('click', f); F.append(b); };
    if (!khach) { const c = document.createElement('select'); c.id = 'skToa'; c.title = c.ariaLabel = 'Đèn trên tòa nhà'; for (const [v, t] of [['tuDong', 'tự đổi màn'], ...Object.entries(MAN).map(([v, m]) => [v, m[0].toLowerCase()]), ['tat', 'tắt']]) c.add(new Option('🏫 Đèn tòa nhà: ' + t, v)); c.value = REG.toa; c.addEventListener('change', () => { REG.toa = c.value; luu(); c.blur(); }); F.append(c); }
    else nut('skToaK', 'Đèn chạy trên tòa nhà', () => { REG.toa = REG.toa === 'tat' ? 'tuDong' : 'tat'; luu(); veDem(); });
    const kh = document.createElement('select'); kh.id = 'skKhoi'; kh.title = kh.ariaLabel = 'Khói sân khấu'; for (const [v, t] of Object.entries(KIEU_KHOI)) kh.add(new Option('🌫 Khói sân khấu: ' + t, v)); kh.value = REG.khoi; kh.addEventListener('change', () => { REG.khoi = kh.value; luu(); kh.blur(); }); F.append(kh);
    nut('skKhoiP', 'Khói để lại sau mỗi quả pháo', () => { REG.khoiPhao = !REG.khoiPhao; luu(); veDem(); }); nut('skPhao', 'Bắn pháo hoa trên mặt hồ', () => { REG.phao = !REG.phao; luu(); if (DM) DM.bat = REG.phao; veDem(); }); nut('skHo', 'Đứng ở bờ hồ nhìn pháo hoa', () => { oHo() ? dat([-690, 755, 22], 0, 3) : dat([2220 + Math.random() * 60, -2290 + Math.random() * 120, 33], 36, 26, true); veDem(); }); return F;
  }
  // bài nhanh hay chậm : nhớ theo từng bài ; bài mới thì đoán từ tên
  let NHO = {}, baiNhip = null; try { NHO = JSON.parse(localStorage.getItem('lycee-nhip') || '{}'); } catch {}
  const maBai = () => { if (nguon) return linkChung(nguon) ? nguon : null; const b = loaDang(); return b ? b.n.l + ':' + b.n.v : null; };
  const nhoNhip = () => { const m = ct === 'canhac' && !khach && maBai(); if (!m) return; delete NHO[m]; NHO[m] = Math.round(REG.bpm * 10) / 10; const k = Object.keys(NHO); if (k.length > 200) delete NHO[k[0]]; try { localStorage.setItem('lycee-nhip', JSON.stringify(NHO)); } catch {} };
  const datNhip = b => { REG.bpm = Math.min(170, Math.max(60, b)); luu(); veNhip(); };
  function theoBai() {
    if (khach) return; const m = maBai(); if (!m) { baiNhip = null; return; } if (m === baiNhip) return;
    if (NHO[m]) { baiNhip = m; return datNhip(NHO[m]); }
    const ten = nguon ? mayVideo()?.ten : loaDang()?.n.ten; if (ten) { baiNhip = m; datNhip(doanNhip(ten)); }
  }
  // « 🎧 Nghe nhịp » : đo BPM thật từ tiếng nhạc (do_nhip.js) ; đo được : { b, m (bài) }
  let doDuoc = null, dangNghe = null;
  const LOI_NGHE = { tuChoi: 'Bạn chưa cho phép nghe, nên chưa đo được nhịp.', khongTieng: 'Chưa có tiếng. Bấm lại và bật ô « chia sẻ cả âm thanh của tab ».', khongMay: 'Máy này không có micro.', imLang: 'Không nghe thấy nhạc. Cho bài hát chạy, mở loa to lên rồi thử lại.', ngat: 'Tiếng bị ngắt giữa chừng, bạn thử lại nhé.', hong: 'Trình duyệt này không đo được nhịp. Bạn dùng 🥁 Gõ nhịp nhé.' };
  const haiMuc = b => (b / 2 >= 60 ? b / 2 : b * 2 <= 170 ? b * 2 : 0);   // cùng một bài có thể đếm chậm hay đếm nhanh gấp đôi
  async function doNhip(cach) {
    if (dangNghe) { dangNghe.thoi = true; return; } const l = luot, m = maBai(), D = dangNghe = { thoi: false, u: 0 }; $('skNgheCo').style.display = 'none';
    if (cach === 'tab' && !m) { dangNghe = null; return ctx.indice('Mở bài hát trước đã: bấm 🎬 Chọn video.', 4000); }
    try {
      const st = await xinTieng(cach), ac = moAm(); NHAC.tat(); AM.khanGia(false); veNhip();
      const r = await ngheNhip(st, ac, { dung: () => D.thoi || l !== luot || m !== maBai(), tienDo: u => { D.u = u; veNhip(); } });
      if (r) {
        const ten = nguon ? mayVideo()?.ten : loaDang()?.n.ten, doan = ten ? loaiNhip(doanNhip(ten)) : 'vua', h = haiMuc(r.bpm); let b = r.bpm; if (h && (doan === 'cham' && b > 116 && h < b || doan === 'nhanh' && b < 92 && h > b)) b = h;
        doDuoc = { b, m }; baiNhip = m; datNhip(b); nhoNhip(); const f = (((ac.currentTime - r.t) * b / 60) % 1 + 1) % 1; den.nhip = Math.max(0, Math.round(den.nhip - f)) + f;
        ctx.indice(r.tin < .5 ? `🎧 Có thể là ${Math.round(b)} nhịp/phút, nhưng chưa chắc. Thử nghe lại ở đoạn có trống.` : `🎧 Đo được ${Math.round(b)} nhịp/phút.` + (haiMuc(b) ? ' Nếu thấy nhanh quá hoặc chậm quá, bấm nút « Đếm » bên cạnh.' : ''), 6000);
      } else if (l === luot && !D.thoi) ctx.indice('Bài hát vừa đổi, bạn bấm nghe lại nhé.', 4000);
    } catch (e) { if (l === luot) ctx.indice(LOI_NGHE[e.ma] || LOI_NGHE.hong, 6000); } finally { dangNghe = null; AM.khanGia(REG.voTay); veNhip(); }
  }
  function bamNghe() {
    if (dangNghe) return doNhip(); const f = nguon && !yt?.co && video && video.crossOrigin && (video.captureStream || video.mozCaptureStream) ? video : null; if (f) return doNhip(f);
    if (!coTab()) return coMic() ? doNhip('mic') : ctx.indice(LOI_NGHE.hong, 5000);
    const o = $('skNgheCo'); o.style.display = o.style.display === 'none' ? 'flex' : 'none';
  }
  function veNhip() {
    const N = $('skNghe'); if (N) { N.textContent = dangNghe ? `🎧 Đang nghe ${Math.round(dangNghe.u * 100)}%  ✕` : '🎧 Nghe nhịp'; N.style.background = dangNghe ? '#b9791c' : ''; const h = doDuoc && doDuoc.m === maBai() && Math.abs(doDuoc.b - REG.bpm) < .06 ? haiMuc(REG.bpm) : 0; $('skDem').style.display = h && !dangNghe ? '' : 'none'; $('skDem').textContent = `Đếm ${Math.round(h)}`; $('skDem').dataset.b = h; }
    const v = $('skBpm'); if (v) { v.value = REG.bpm; $('skBpmV').textContent = Math.round(REG.bpm) + ' nhịp/phút'; const l = loaiNhip(REG.bpm); for (const b of $('skTocDo').children) { b.setAttribute('aria-pressed', b.dataset.l === l); b.style.background = b.dataset.l === l ? '#b9791c' : ''; } }
    if ($('skNhom')) $('skNhom').textContent = '💃 Nhóm nhảy: ' + (REG.nhay > 4 ? 'đông' : REG.nhay ? 'ít' : 'tắt');
  }
  function nutNhom() { const b = document.createElement('button'); b.type = 'button'; b.id = 'skNhom'; b.title = 'Đông 8 bạn, ít 4 bạn (nhẹ máy hơn), tắt'; b.addEventListener('click', () => { REG.nhay = REG.nhay > 4 ? 4 : REG.nhay ? 0 : 8; luu(); veNhip(); if (NN) xepNhom(); }); return b; }

  // ================= chương trình =================
  const phongMac = (c = ct) => { if (!phong || !c || c === 'video' || c === 'canhac' && ct === c && nguon && trenMan()) return; phong.phong({ ...PHONG_MAC[c], ...(khach ? chuKhach || {} : REG.chu[c] || {}) }); manHinh = 0; };
  async function tai() {
    if (!nhom) dung();
    return dangTai ||= taoKhanGia({ renderer: ctx.renderer, scene, patch: ctx.patchPost, nhe: MOBILE }).then(x => { kg = x; kg.U.uGocSk.value.copy(H2T(-250, 760, 200)); xepKhan(); kg.nhom.visible = !!ct && ct !== 'chup'; }).catch(e => { dangTai = null; console.warn('khán giả :', e); });
  }
  function dat(p, yaw, pitch = 0, dung = false) {
    if (khach && !dangChoi && !dung) {   // người xem : tìm chỗ thoáng, đừng đứng trùng với người đã tới
      const ng = [...(ctx.MU?.()?.autres || [])].filter(([u, a]) => a.d && window.__sk.cua(u, a.d.sk) === khach).map(x => x[1].d), truoc = p[0] > -500; let hay = -1;
      for (let i = 0; i < 14; i++) { const x = truoc ? -432 + Math.random() * 40 : -760 + Math.random() * 270, y = truoc ? 560 + Math.random() * 210 : 743 + Math.random() * 24, d = Math.min(200, ...ng.map(a => Math.hypot(a.x - x, a.y - y))); if (d > hay) { hay = d; p = [x, y, 22]; } }
      yaw = Math.atan2((CHO.man.y0 + CHO.man.y1) / 2 - p[1], CHO.man.x - p[0]) / RAD;
    } P.pos = [p[0], p[1], p[2] + EXT[2] + 1]; P.vel = [0, 0, 0]; P.eyeZ = P.pos[2]; P.yaw = yaw; P.pitch = pitch; }
  const choChi = () => [[-1318, 456, 53], camera.aspect < 1 ? 14 : 26.9, 10.5];   // chỗ đứng, góc nhìn anh LE chọn cho link chỉ xem (đo từ ảnh chụp màn hình, góc mở 80°) ; điện thoại dựng đứng thì quay về phía sân khấu
  // chỗ đứng xem ca nhạc (anh LE chọn hai góc sau bằng ảnh chụp màn hình, 2026-12-31) ; vung : chỉ đi lại trong đó, z : mặt sàn
  const CHO_XEM = [['dưới sân', () => (CHI ? choChi() : [[-690, 755, 22], 0, 3])], ['mái hiên tầng 2', () => [[-1300, 868, 208], -7.5, -8.8], { z: 208, x0: -1480, x1: -1120, y0: 800, y1: 1080 }], ['nóc nhà đối diện', () => [[-1485, -159, 352], 40, 3.8], { z: 352, x0: -1725, x1: -1245, y0: -395, y1: -118 }]];
  let choXem = 0;
  function raCho(i) { choXem = i; P.fly = false; dat(...CHO_XEM[i][1](), true); for (const c of document.querySelectorAll('.skCho')) c.value = i; }
  function chonCho() { const c = document.createElement('select'); c.className = 'skCho'; c.title = c.ariaLabel = 'Chỗ đứng xem'; CHO_XEM.forEach(([t], i) => c.add(new Option('📍 ' + t[0].toUpperCase() + t.slice(1), i))); c.value = choXem; c.addEventListener('change', () => { raCho(+c.value); c.blur(); }); return c; }
  const mcShow = () => themNguoi({ corps: 'fille', tete: 'fille', haut: 'fille', bas: 'fille', chaussures: 'fille', taille: 1.6, couleurs: { haut: '#d5274a', bas: null, chaussures: null } }, CHO.mc, 180, { coMic: true });
  // ---------- tường vô hình : chỉ có trong thế giới của chương trình, người xem không lên sân khấu. Người ở thế giới chung đi lại tự do ----------
  const trong = (p, v) => p[0] > v.x0 && p[0] < v.x1 && p[1] > v.y0 && p[1] < v.y1 && p[2] < 280, BUC = { x0: -345, x1: -60, y0: 394, y1: 1127 };
  const SAN = { x0: -1700, x1: -340, y0: 200, y1: 1330 };
  function chan(cu) {   // cu : chỗ đứng trước bước đi này
    const vg = CHI && ct && CHO_XEM[choXem][2];
    if (vg) {   // đứng trên cao : không bước ra khỏi mép
      const coSan = (x, y) => { const t = ctx.trace([x, y, vg.z + EXT[2] + 4], [x, y, vg.z + EXT[2] - 20]); return t.start || t.frac < 1 && t.n?.[2] > .7; };   // sát tường cũng tính là có sàn
      const vung = (x, y) => x > vg.x0 && x < vg.x1 && y > vg.y0 && y < vg.y1 && [[0, 0], [12, 0], [-12, 0], [0, 12], [0, -12]].every(([a, b]) => coSan(x + a, y + b));
      if (P.pos[2] < vg.z + EXT[2] - 30) return raCho(choXem);   // lỡ rơi xuống : đưa về chỗ cũ
      if (!vung(P.pos[0], P.pos[1])) { if (vung(P.pos[0], cu[1])) { P.pos[1] = cu[1]; P.vel[1] = 0; } else if (vung(cu[0], P.pos[1])) { P.pos[0] = cu[0]; P.vel[0] = 0; } else { P.pos[0] = cu[0]; P.pos[1] = cu[1]; P.vel[0] = P.vel[1] = 0; } }
    } else if (CHI && ct) for (const [i, a, b] of [[0, SAN.x0, SAN.x1], [1, SAN.y0, SAN.y1]]) if (P.pos[i] < a && P.pos[i] < cu[i] || P.pos[i] > b && P.pos[i] > cu[i]) { P.pos[i] = cu[i]; P.vel[i] = 0; }
    if (!ct || !khach || dangChoi || !trong(P.pos, BUC) || trong(cu, BUC)) return;   // sắp bước lên sân khấu : trượt dọc theo tường
    const a = [P.pos[0], cu[1], P.pos[2]], b = [cu[0], P.pos[1], P.pos[2]]; if (!trong(a, BUC)) { P.pos[1] = cu[1]; P.vel[1] = 0; } else if (!trong(b, BUC)) { P.pos[0] = cu[0]; P.vel[0] = 0; } else { P.pos[0] = cu[0]; P.pos[1] = cu[1]; P.vel[0] = P.vel[1] = 0; }
  }
  // ---------- xem chung (sk_chung.js) ----------
  const docChu = a => (Array.isArray(a) ? { tren: String(a[0] ?? '').slice(0, 60), to: String(a[1] ?? '').slice(0, 40), duoi: String(a[2] ?? '').slice(0, 60) } : {});
  const mayVideo = () => { const y = yt?.may; if (yt?.co) return y?.getPlayerState ? { st: y.getPlayerState(), vt: () => y.getCurrentTime() || 0, dai: y.getDuration?.() || 0, ten: y.getVideoData?.()?.title || '', chay: () => y.playVideo(), nghi: () => y.pauseVideo(), tua: t => y.seekTo(Math.max(0, t), true), nhanh: v => y.setPlaybackRate(v) } : null;
    return video && nguon ? { st: video.ended ? 0 : video.paused ? 2 : video.readyState > 2 ? 1 : 3, vt: () => video.currentTime, dai: video.duration || 0, ten: tenF || /^http/.test(nguon) ? tenTep(nguon) : '', chay: () => video.play().catch(() => {}), nghi: () => video.pause(), tua: t => { video.currentTime = Math.max(0, t); }, nhanh: v => { video.playbackRate = v; } } : null; };
  const theo = taoTheo(() => CH.gio());
  function ttPhim(cu) {   // video đang chiếu (chương trình video và ca nhạc)
      const v = nguon && linkChung(nguon) ? nguon : null; if (v !== (cu.v ?? null)) { const m = v && mayVideo(); if (v && ![1, 2].includes(m?.st)) return {}; theo.lai(); return { v, lap: conTiep() ? 1 : null, rieng: nguon && !v ? 1 : null, tt: m ? m.st : null, vt: m ? m.vt() : null, t: m ? CH.gio() : null }; }   // có hình rồi mới báo, để máy người xem mở đúng chỗ
      const lap = conTiep() ? 1 : null; if (lap !== (cu.lap ?? null)) return { lap }; return v ? theo.phat(mayVideo(), cu) : { rieng: nguon ? 1 : null };
  }
  function docTrangThai(cu) {   // mình là người mở : trạng thái gửi đi
    if (cu.c === 'video') return { man: REG.man, ...ttPhim(cu) };
    const x = { ...PHONG_MAC[cu.c], ...(REG.chu[cu.c] || {}) }, ch = [x.tren || '', x.to || '', x.duoi || ''];
    if (cu.c === 'canhac') { const t = CH.gio(), lech = cu.tn ? Math.abs(cu.nh + (t - cu.tn) / 60000 * cu.bpm - den.nhip) : 9; return { ch, ml: REG.loaMan ? 1 : 0, man: REG.man, toa: REG.toa, ds: hang?.goc ? docDs(hang.goc) : null, ...ttPhim(cu), ...(cu.bpm !== Math.round(REG.bpm * 10) / 10 || lech > .5 ? { bpm: Math.round(REG.bpm * 10) / 10, nh: Math.round(den.nhip * 100) / 100, tn: t } : {}) }; }
    if (cu.c === 'gameshow') { let ph = null; if (hinh) { let [f, a] = hinh; if (f === 'diem') a = [a[0], a[1].map(({ ten, diem, mau }) => ({ ten, diem, mau }))]; else if (f === 'oChu') a = [{ ...a[0], dap: [...a[0].dap].map((c, i) => (a[0].mo[i] || c === ' ' ? c : '?')).join('') }]; ph = JSON.stringify([f, a]); } return { ph, n: loiMc[0], noi: loiMc[1], kieu: den.kieu, ...(V?.guiDi ? (({ cho, ...g }) => ({ g: JSON.stringify(g), cho }))(V.guiDi()) : { g: null, cho: 0 }) }; }
    return { ch };
  }
  let chCu = '', dsXem = null, sXem = null;   // sXem : trạng thái cuối cùng của người mở ; dsXem : playlist của người mở, để nghe tiếp khi họ thoát
  // người mở đã thoát : ai đang nghe chung thì nghe tiếp một mình, bài và chỗ đứng giữ nguyên (anh LE). Trả về false nếu không có gì để nghe tiếp
  function tiep() {
    if (!khach || ct !== 'canhac' && ct !== 'video' || !nguon || !linkChung(nguon)) return false;
    const v = nguon, ds = dsXem, m = mayVideo(); khach = null; if (xemLap) REG.lap = true; if (sXem?.man) REG.man = sXem.man; if (sXem && sXem.ml != null) REG.loaMan = !!sXem.ml; phanUI(); ghiXem({ l: v }); if (m?.st === 2) m.chay();
    dsCho = ds && v.startsWith('yt:') ? { ds, v } : null;   // đọc playlist thì phải dừng trình phát : để tới khi hết bài này
    return true;
  }
  let xemLap = 0, dsCho = null;
  async function tiepDs({ ds, v }) {
    const l = ++lanDs; taoManYT(); const ids = await yt.docDs(ds).catch(() => null); if (l !== lanDs || !coMay() || khach) return; const n = ids?.length, i = (ids?.indexOf(v.slice(3)) ?? -1) + 1;
    if (n && (i < n || REG.lap)) phatHang(ids.map(x => 'yt:' + x), i % n, linkDs(ds)); else boPhim();
  }
  function apDung(s) {   // mình là người xem
    if (!nhom?.visible) return; sXem = s; dsXem = s.ds || null; xemLap = s.lap && !s.ds;
    if (coMay()) {
      if (s.v && s.v !== nguon && linkChung(s.v)) { nguon = s.v; theo.lai(); chieuLink(s.v.startsWith('yt:') ? `https://youtu.be/${s.v.slice(3)}?t=${Math.max(0, Math.floor((s.vt || 0) + (s.tt === 1 ? (CH.gio() - s.t) / 1000 : 0)))}` : s.v, s.tt === 1); nguon = s.v; }
      else if (!s.v && ct === 'canhac') { if (nguon) boPhim(); if (s.rieng && !riengCu) ctx.indice(`${CH.ten(khach)} đang mở một video riêng trong máy, bạn không xem chung được.`, 5000); riengCu = s.rieng; }
      else if (!s.v && (nguon !== '' || chCu !== 'r' + s.rieng)) { nguon = ''; chCu = 'r' + s.rieng; yt?.tat(); video?.pause(); phong.chu(s.rieng ? 'Chưa xem chung được' : 'Chiếu phim sân trường', s.rieng ? `${CH.ten(khach)} đang mở một video riêng trong máy` : `Chờ ${CH.ten(khach)} chọn video`); }
      if (s.v) theo.theo(mayVideo(), s);
    }
    if (ct === 'canhac') { if (s.tn) { const nh = s.nh + (CH.gio() - s.tn) / 60000 * bpmNay(); if (Math.abs(nh - den.nhip) > .12) den.nhip = nh; } }
    if (s.ch && ct !== 'video' && ct !== 'gameshow') { const j = JSON.stringify(s.ch); if (j !== chCu) { chCu = j; chuKhach = docChu(s.ch); phongMac(); } }
  }
  async function batDau(c, o = {}) {
    if (!AV.lib) return ctx.indice('Đang tải nhân vật, chờ một chút…', 1500);
    if (!ct) truocKhi = { p: [...P.pos], yaw: P.yaw }; tat(true); ctx.avant(); if (!o.khach && /^(gameshow|chup|video)$/.test(c)) ctx.libererSouris(); moAm(); if (c !== 'canhac') AM.napVo(); ct = c; khach = o.khach || null; sXem = dsXem = null; hinh = nguon = hang = dangXem = null; daXem = []; dangDoc = false; lanDs++; loiMc = [0, '']; theo.lai(); dangChoi = false; CH.mo(c, khach, o.choi); chuKhach = khach ? docChu(CH.trangThai()?.ch) : null; const l = luot; document.body.classList.add('sk'); document.body.dataset.sk = khach && c === 'gameshow' ? 'gsxem' : c; phanUI();
    if (!kg) ctx.indice('Đang dựng sân khấu…', 2500); await tai(); if (l !== luot) return;
    nhom.visible = true; manNay = 0; capMan(); ctx.anCot(true); kDich = c === 'chup' ? (o.toi ? 1 : 0) : 1; if (kg) { kg.nhom.visible = c !== 'chup'; Object.assign(kg.DICH, { vo: 0, gio: 0, lac: 0, gay: 0 }); } phongMac(); den.kieu = 'thuong';
    try {
      if (c === 'gameshow' && khach) { dat([-690, 755, 22], 0, 3); den.kieu = 'thuong'; V.mc = mcShow(); await chayDoVui(S, { xem: () => CH.trangThai() }); }
      else if (c === 'gameshow') { dat(CHO.toi, 228, innerHeight < 460 ? -17 : -8); V.mc = mcShow(); await chayDoVui(S, o); }
      else if (c === 'canhac') await caNhac(l, o.bai);
      else if (c === 'le') await buoiLe(l);
      else if (c === 'video') { camera.aspect < 1 ? datXem([-660, 755, 22], -9, 5) : datXem([-436, 664, 22], 0, 8); manHinh = 1; den.kieu = 'phim'; phong.chu('Chiếu phim sân trường', khach ? 'Đang nối với máy chiếu…' : 'Chọn một video ở bảng bên dưới'); }
      else if (c === 'chup') await AC.vao(o);
    } catch (e) { if (!(e instanceof Dung)) { console.error(e); tat(); } }
  }
  async function caNhac(l, bai) {
    if (CHI) { raCho(0); anBang(true); } else { datXem([-690, 755, 22], 0, 3); choXem = 0; for (const c of document.querySelectorAll('.skCho')) c.value = 0; }
    NN ||= taoNhomNhay(AV.lib); NN.nap(); baiNhip = null;
    V.mc = themNguoi({ corps: 'fille', tete: 'fille', haut: 'fille', bas: 'fille', chaussures: 'fille', taille: 1.6 }, [-264, 755, 40], 180, { coMic: true, nhay: 'hat' }); xepNhom();
    den.kieu = 'nhac'; if (bai) chieuLink(bai); khan.reo(3, .7); kg.DICH.lac = .1; kg.DICH.gay = 1; $('skNoi').textContent = khach ? 'Đèn đang chạy theo nhịp. Bạn đi lại thoải mái.' : bai ? 'Bạn đi lại thoải mái. Đổi bài: bấm 🎬 Chọn video.' : 'Chưa có bài hát. Bấm 🎬 Chọn video để mở nhạc.';
    for (;;) { await cho(14); kiem(l); khan.reo(2.5, .35 + Math.random() * .4); window.__game?.HT?.kd?.reo(4); }
  }
  async function buoiLe(l) {
    dat([-690, 755, 22], 0, 3);
    V.mc = themNguoi({ corps: 'fille', tete: 'fille', haut: 'fille', bas: 'fille', chaussures: 'fille', taille: 1.6 }, [-300, 716, 40], 180, { coMic: true }); den.kieu = 'le'; AM.mo(); const C = { ...PHONG_MAC.le, ...(khach ? chuKhach || {} : REG.chu.le || {}) }; if (khach && CH.gio() - CH.trangThai()?.id > 25000) { $('skNoi').textContent = 'Buổi lễ đang diễn ra. Bạn đi lại thoải mái.'; return; }
    await cho(2.5); await noi('Kính thưa quý thầy cô, thưa các bạn học sinh thân mến!'); khan.vo(3); await cho(2); await noi(`Chào mừng thầy cô và các bạn đến với ${C.to.toLowerCase()}, ${C.duoi.toLowerCase()}.`); khan.vo(4); await cho(3);
    await noi('Dù mai này đi đâu, chúng mình vẫn luôn nhớ sân trường này, nhớ hàng ghế nhựa đỏ và những người bạn ngồi bên.'); khan.reo(3); await cho(3); $('skNoi').textContent = 'Buổi lễ đang diễn ra. Bạn đi lại thoải mái.'; kiem(l);
  }
  // ---------- màn chiếu dùng chung cho « Chiếu video » và « Ca nhạc » (anh LE) : hai chương trình chỉ khác khung cảnh và ánh sáng ----------
  // Ca nhạc : có video của chương trình, hoặc video của loa trường gắn vào màn này (nhac_troi.js), thì ban nhạc ẩn đi ; hết video thì ban nhạc trở lại.
  const coMay = () => ct === 'video' || ct === 'canhac';
  const trenMan = () => !!(khach ? (CH.trangThai() || sXem)?.ml ?? 1 : REG.loaMan);   // ca nhạc : video nằm trên màn sân khấu, hay ở trên trời
  const KIEU_MAN = { san: 'trên sân khấu', tren: 'lớn, phía trên bảng chữ', kin: 'kín mặt sân khấu', phong: 'to ở chỗ phông, bỏ mái che', xa: 'rất to ở xa trên trời, sau pháo hoa' };
  const kieuMan = () => { const v = khach ? (CH.trangThai() || sXem)?.man : REG.man; return coMay() && KIEU_MAN[v] && (ct === 'video' || trenMan()) ? v : 'san'; };   // người xem theo chỗ người mở chọn
  function chonMan() {   // ô chọn chỗ đặt màn hình
    const c = document.createElement('select'); c.id = 'skMan'; c.title = c.ariaLabel = 'Chỗ đặt màn hình'; for (const [v, t] of [...Object.entries(KIEU_MAN), ...(ct === 'canhac' && !CHI ? [['troi', 'trên trời']] : [])]) c.add(new Option('📺 Màn hình: ' + t, v)); c.value = ct === 'canhac' && !REG.loaMan ? 'troi' : kieuMan();
    c.addEventListener('change', () => { if (ct === 'canhac') REG.loaMan = c.value !== 'troi'; if (c.value !== 'troi') REG.man = c.value; luu(); c.blur(); if (/tren|xa/.test(c.value) && P.pos[0] > -1000) ctx.indice('Màn hình ở trên cao: lùi ra giữa sân rồi ngẩng lên nhìn nhé.', 5000); }); return c;
  }
  // chỗ đứng lúc bắt đầu cho thấy trọn màn hình ; màn trên sân khấu thì giữ chỗ cũ
  const datXem = (...cu) => { const v = kieuMan(), r = () => (khach ? (Math.random() - .5) : 0); if (v === 'tren') dat([-1318 + 60 * r(), 456 + 160 * r(), 53], 17, 17, true); else if (v === 'xa') dat([-1318 + 60 * r(), 456 + 160 * r(), 53], 17, 20, true); else if (v !== 'san') dat([-900 + 60 * r(), 755 + 20 * r(), 22], 0, v === 'phong' ? 10 : 5, true); else dat(...cu); };
  const phimTroi = () => ct === 'canhac' && !!nguon && !trenMan();
  const loaDang = () => { const L = window.__nhac; return L && !L.CFG.tat ? L.hienTai() : null; };   // bài loa trường đang phát
  const loaLenMan = () => ct === 'canhac' && !nguon && trenMan() && loaDang()?.n.l === 'yt' && !window.__nhac.phat?.loi;
  let dangDoc = false, gocMan = null, manNay = 0, kmNay = '', riengCu = null;   // manNay : 'phim' | 'loa' | null
  // bỏ mái che (màn hình ở chỗ tấm phông) : cất mái, bảng chữ, giàn đèn ; đèn rọi sang hai trụ hai bên, dây đèn của bảng chữ viền quanh màn hình, cụm đèn chiếu trời lên nóc màn hình
  let boMai = false;
  function datMai(bo) {
    const M = CHO.manPhong; V.phong.visible = V.lua.visible = V.mai.visible = V.chu.visible = !bo; V.khongMai.visible = bo; if (bo === boMai) return; boMai = bo;
    V.dau.forEach((d, i) => d.copy((bo ? V.dauTru : V.dauMai)[i])); const P_ = V.bong.geometry.attributes.position; P_.array.set(V.bongMai); if (bo) for (let i = 0; i < V.soBong; i++) H2T(M.x - 3, M.y0 + 15 + (i % 16) * 45, i < 16 ? M.z1 + 9 : M.z0 - 9).toArray(P_.array, i * 3); V.dau.forEach((d, i) => d.toArray(P_.array, (V.soBong + i) * 3)); P_.needsUpdate = true;
  }
  const theoMai = () => { DM?.datCum(boMai ? [CHO.manPhong.x + 8, 905, CHO.manPhong.z1 + 6] : null); TOA?.datBang(boMai ? CHO.manPhong : null); };
  let ytLoa = null;
  function khoetLo() {   // sau khi trình phát vừa được đặt đúng chỗ
    const y = manNay === 'phim' ? yt : manNay === 'loa' ? ytLoa : null, duoc = REG.truoc !== false && !ctx.vr.on; V.lo.visible = !!y?.co && y.datSau(duoc && (!!ct || k > .02)); if (yt && y !== yt) yt.datSau(false);
  }
  const nutTruoc = () => { const b = document.createElement('button'), ve = () => { b.textContent = '🌫 Che được màn hình: ' + (REG.truoc !== false ? 'bật' : 'tắt'); }; b.type = 'button'; b.id = 'skTruocMan'; b.title = 'Khói, đèn, khán giả che được video YouTube như màn hình thật'; ve(); b.addEventListener('click', () => { REG.truoc = REG.truoc === false; luu(); ve(); }); return b; };
  function capMan() {
    const m = ct === 'video' || ct === 'canhac' && nguon ? phimTroi() ? 'troi' : 'phim' : loaLenMan() ? 'loa' : null;
    if (ct === 'canhac') {
      for (const n of nguoi) { const an = !!m && m !== 'troi' && (kieuMan() === 'kin' || !REG.nhay && kieuMan() === 'san');   // có nhóm nhảy : màn nhỏ lại và ở trên cao, mọi người vẫn nhảy bên dưới
        n.p.objet.visible = !an; if (n.mic) n.mic.visible = !an; }
    }
    if (m === 'troi') V.phong.material.uniforms.uVai.value = +!yt?.co;   // file video dùng chung ảnh với tấm phông : để phông trơn
    V.tuong.material.uniforms.uNhip.value = den.nhip % 4000; V.tuong.material.uniforms.uC.value = ct === 'canhac' ? 1 : .0;
    const km = kieuMan(); if (m === manNay && km === kmNay) return; kmNay = km; const cu = manNay; manNay = m; const co = !!m && m !== 'troi'; V.man.visible = co || km === 'tren' || km === 'phong'; V.tru.visible = km === 'tren'; datMai(km === 'phong'); theoMai(); V.tuong.visible = co && km === 'kin'; for (const o of V.day) o.visible = km === 'san'; { const F = manHien(), G = CHO.man; V.quayGoc ||= V.man.quaternion.clone(); if (F.truc) { V.man.scale.set(F.rong / (G.y1 - G.y0), F.rong * 9 / 16 / (G.z1 - G.z0), 20); V.man.position.copy(F.truc.T); V.man.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(F.truc.P, F.truc.L, F.truc.N)); } else { V.man.scale.set((F.y1 - F.y0) / (G.y1 - G.y0), (F.z1 - F.z0) / (G.z1 - G.z0), 1); V.man.quaternion.copy(V.quayGoc); V.man.position.copy(H2T(F.x, (F.y0 + F.y1) / 2, (F.z0 + F.z1) / 2)); } gocMan = null; if (yt && m === 'phim') yt.datGoc(gocChieu()); } if (m !== 'troi') V.phong.material.uniforms.uVai.value = +co; $('skBoV')?.style.setProperty('display', m === 'phim' || m === 'troi' ? '' : 'none');
    if (yt && cu === 'troi') { yt.datKhuat(false); yt.datCo(960, 540); yt.datGoc(gocChieu()); }
    if (ct === 'canhac' && !khach && !CHI) $('skNoi').textContent = m ? 'Bạn đi lại thoải mái. Đổi bài: bấm 🎬 Chọn video.' : 'Chưa có bài hát. Bấm 🎬 Chọn video để mở nhạc.';
    if (ct === 'canhac') m === 'phim' ? 0 : m === 'loa' ? phong.chu('Loa trường', 'Đang mở video…') : phongMac();
  }
  // ca nhạc : cất video, ban nhạc trở lại
  function boPhim() { lanDs++; dangDoc = false; hang = nguon = null; yt?.tat(); video?.pause(); theo.lai(); veHang(); phongMac(); }
  // ---------- link chia sẻ ca nhạc (anh LE) : bấm vào là vào thẳng đêm ca nhạc, nghe bài đã chọn ----------
  async function chiaSeCa() {
    const s = khach ? CH.trangThai() : null, o = $('skUrl')?.value.trim(), b = loaDang();
    let l = khach ? (s?.ds ? linkDs(s.ds) : s?.v) : hang?.goc || nguon; const v = khach ? s?.v : nguon; let ten = l && !docDs(l) ? mayVideo()?.ten : '';
    if (l && !docDs(l) && !linkChung(l)) return ctx.indice('Video trong máy không có link nên không chia sẻ được. Bạn dùng link YouTube, SoundCloud, Suno hoặc Dropbox nhé.', 4500);
    if (!l && o) l = gonLink(o); if (!l && b?.n.l === 'yt') { l = 'yt:' + b.n.v; ten = b.n.ten; }
    if (!l || !docCa(maCa(l))) return ctx.indice(l ? 'Chỉ chia sẻ được link YouTube, SoundCloud, Suno hoặc Dropbox.' : 'Chọn bài trước đã: bấm 🎬 Chọn video rồi dán link bài hát hoặc playlist.', 4500);
    if (!ten) ten = (await tenYT(l)) || ''; window.__truong?.partager({ k: 'ca', ca: maCa(l, v), bai: String(ten).replace(/\s+/g, ' ').trim().slice(0, 80), lap: khach ? !!s?.lap && !s.ds : REG.lap, nhip: Math.round(bpmNay() * 10) / 10 });
  }
  async function moLinkCa({ ca, tu, lap, nhip }) {
    const d = docCa(ca); if (!d) return ctx.indice('Link ca nhạc này không đúng.', 4000); ctx.indice('🎵 Đang mở đêm ca nhạc…', 4000); ctx.libererSouris();
    const doi = async (f, ms) => { const t = performance.now(); while (!f() && performance.now() - t < ms) await new Promise(r => setTimeout(r, 200)); return f(); };
    if (!await doi(() => AV.lib, 60000)) return ctx.indice('Mạng chậm quá, bạn thử tải lại trang nhé.', 5000);
    // có người đang mở đúng bài này thì vào nghe chung, ưu tiên người gửi link ; không có thì tự mở
    const tim = () => { const L = CH.cacCt().filter(([, s]) => s.c === 'canhac' && (d.ds ? s.ds === d.ds : s.v === d.v)); return (L.find(x => x[0] === tu) || L[0])?.[0]; };
    const u = CHI ? null : await doi(tim, MU_()?.R ? 2000 : 5000); ctx.libererSouris();
    if (u) { batDau('canhac', { khach: u }); ctx.indice(`🎵 Bạn đang nghe cùng ${CH.ten(u)}.`, 4000); } else { REG.lap = !!lap || CHI; if (CHI) { REG.khan = 450; REG.loaMan = true; REG.nhay ||= MOBILE ? 4 : 8; } if (nhip >= 60 && nhip <= 170 && d.v && !d.ds) NHO[d.v] = nhip; batDau('canhac', { bai: d.link }); }
    if (CHI) return chamNghe();
    // trình duyệt (nhất là iPhone) có thể chặn tự phát : chạm một cái là phát
    await doi(() => mayVideo()?.st === 1 || ct !== 'canhac', 12000); if (ct !== 'canhac' || mayVideo()?.st === 1 || !yt?.co) return; ctx.indice('Chạm vào màn hình để nghe nhạc.', 6000);
    addEventListener('pointerdown', () => { if (ct === 'canhac' && mayVideo()?.st !== 1) mayVideo()?.chay(); }, { once: true, capture: true });
  }
  // link chỉ xem : chưa có tiếng sau vài giây thì hiện nút to để chạm (trình duyệt không cho trang tự phát tiếng khi chưa ai chạm vào)
  function chamNghe() {
    const b = document.createElement('button'), t0 = performance.now(); b.type = 'button'; b.id = 'chiNghe'; b.textContent = '▶ Chạm để nghe nhạc'; let xong = false; b.style.display = 'none'; document.body.append(b);
    const phat = () => { if (!xong) mayVideo()?.chay(); }; addEventListener('pointerdown', phat, true);
    const iv = setInterval(() => { const m = mayVideo(); if (m?.st === 1) { xong = true; b.remove(); removeEventListener('pointerdown', phat, true); clearInterval(iv); $('skNoi').textContent = '🎵 ' + (m.ten || 'Ca nhạc'); } else if (performance.now() - t0 > 4000 && m && m.st !== 3) b.style.display = ''; }, 300);
  }
  function tat(nhanh = false) {
    if (!ct && !nguoi.length) return; luot++; const cu = ct, veCho = !nhanh && truocKhi && (khach || CH.cacCt().length); ct = null; khach = null; if (veCho) { P.pos = [...truocKhi.p]; P.vel = [0, 0, 0]; P.eyeZ = P.pos[2]; P.yaw = truocKhi.yaw; P.pitch = 0; } dangChoi = false; CH.dong(); kDich = 0; bo = null; may.dat = may.kich = null; for (const n of [...nguoi]) boNguoi(n); AC?.ra(); V?.donVong?.(); NHAC.tat(); window.speechSynthesis?.cancel?.(); manHinh = 0;
    if (video) { video.pause(); } yt?.tat(); if (kg) Object.assign(kg.DICH, { vo: 0, gio: 0, lac: 0, gay: 0 }); document.body.classList.remove('sk'); delete document.body.dataset.sk; anBang(false); if (!nhanh && cu) ctx.reprendreSouris();
    for (const c of cho_.splice(0)) c.ko(new Dung());
  }

  // ================= giao diện =================
  const css = document.createElement('style'); css.textContent = `
#skP{display:none;position:fixed;left:50%;bottom:10px;transform:translateX(-50%);z-index:6;width:min(820px,calc(100vw - 148px));box-sizing:border-box;background:rgba(10,14,40,.82);border:1px solid #7f9bff55;border-radius:16px;padding:10px 14px;color:#fff;box-shadow:0 8px 30px #0008}
body.sk #skP{display:block} #skHien{display:none} #skP.an{width:auto;padding:0;background:none;border:0;box-shadow:none} #skP.an>*{display:none!important} #skP.an>#skHien{display:block!important;background:rgba(10,14,40,.6);border:1px solid #ffffff40;opacity:.75;min-height:38px;padding:4px 16px} #skP>.skCho{display:none} body.sk #skP.an:has(>.skCho){display:flex;gap:8px;justify-content:center;max-width:calc(100vw - 12px)} #skP.an:has(>.skCho)>#skHien{white-space:nowrap;padding:4px 12px} #skP.an>.skCho{display:block!important;background:rgba(10,14,40,.6);color:#fff;border:1px solid #ffffff40;opacity:.75;min-height:38px;padding:4px 10px;border-radius:10px;font:15px "Be Vietnam Pro",sans-serif;min-width:0} .skCho option{background:#0a0e28;color:#fff} #skP.an>#skHien.goi{background:#d99a00;opacity:1;font-weight:700} body.cb #skP,body.sk #hud,body.sk #poi,body.sk #cross,body.sk #muBansBtn,body.sk #muEtat{display:none!important}
#skDau{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:14px}#skTen{color:#ffd23c;font-weight:700}#skDiem{display:flex;gap:6px;flex-wrap:wrap}#skDiem span{background:#ffffff1c;border-radius:12px;padding:1px 10px}#skDiem .toi{background:#b9791c}#skDiem b{margin-left:4px}
#skDau .xa{margin-left:auto;display:flex;gap:6px}#skP button{min-height:40px;font-size:15px;padding:6px 14px;border-radius:10px}#skDau button{min-height:34px;padding:3px 11px;font-size:14px;background:#ffffff1f}
#skGio{height:6px;border-radius:3px;background:#ffffff22;margin:7px 0;overflow:hidden;display:none}#skGio i{display:block;height:100%;width:100%;background:#ffd23c}#skGio.gap i{background:#ff5a4a}
#skNoi{font-size:16px;line-height:1.4;margin:5px 0;min-height:22px;color:#e9edff}#skCau{font-size:19px;font-weight:700;line-height:1.35;margin:4px 0 8px;display:none}
#skTl{display:grid;grid-template-columns:1fr 1fr;gap:7px}#skTl:empty,#skNut:empty{display:none}#skTl button{text-align:left;background:#2a45aa;line-height:1.25;min-height:46px}#skTl button b{color:#ffd23c;margin-right:8px}#skTl button.chon{background:#b9791c}#skTl button.dung{background:#1f9d4d}#skTl button.sai{background:#a3263a}#skTl button:disabled{opacity:1;cursor:default}
#skNut{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;align-items:center}#skNut button{background:#2a45aa}#skNut .chu{min-width:38px;padding:4px 0;min-height:40px;background:#2a45aa;flex:0 0 auto}#skNut .chu:disabled{opacity:.28}#skNut input,#skNut select{font:16px "Be Vietnam Pro",sans-serif;padding:8px 10px;border-radius:8px;border:1px solid #8aa;background:#fff;color:#111;min-width:0}#skNut input[type=text]{flex:1 1 180px}
#skNut .skCon{display:none;flex-wrap:wrap;gap:6px;align-items:center;width:100%}#skNut .skCon.mo{display:flex}#skNut .skChinh{flex:1 1 auto;min-height:46px}#skNut .skHang{display:flex;flex-wrap:wrap;gap:6px;align-items:center;flex:1 1 100%;min-width:0}#skNut .skHang>button,#skNut .skHang>label.nut{flex:1 1 auto;text-align:center}#skNut .skHang>button{padding:6px 10px}#skNut .skNhipO{display:flex;gap:8px;align-items:center;flex:1 1 200px}#skNut .skNhipO input{flex:1;padding:0;border:0;background:none}#skVe{display:none;color:#fff}#skP.con #skVe{display:block}#skP.con #skTen,#skP.con #skNoi{display:none}#skTenCon{display:none;color:#ffd23c;font-weight:700}#skP.con #skTenCon{display:block}
#skO{display:none;gap:3px 9px;flex-wrap:wrap;justify-content:center;margin:4px 0}#skO span{display:flex;gap:2px}#skO i{font-style:normal;font-weight:800;width:23px;height:29px;border-radius:4px;background:#2f8f6a;display:grid;place-items:center;color:#b01e2c;font-size:18px}#skO i.mo{background:#fff8e6}
#skBox .ds{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}#skBox .ds button{display:flex;flex-direction:column;align-items:flex-start;gap:2px;background:#2f3a4d;text-align:left;padding:12px;font-size:16px}#skBox .ds small{font-weight:400;opacity:.8;font-size:13px}#skBox .ds span{font-size:26px}
#skBox label{display:flex;gap:10px;align-items:center;margin:10px 0;flex-wrap:wrap}#skBox input[type=text],#skBox select{font:16px "Be Vietnam Pro",sans-serif;padding:8px;border-radius:8px;border:1px solid #667;background:#fff;color:#111;min-width:0;flex:1 1 160px}
body.sk[data-sk=chup] #touch,body.sk[data-sk=gameshow] #touch{display:none!important}
@media (max-width:760px){#skNut .skDai,#skP.con #skGiong,#skP.con #skVo{display:none}#skNut .skHang{flex-wrap:nowrap}#skNut .skHang>button,#skNut .skHang>label.nut{padding:6px 7px!important;font-size:14px;min-width:0}#skNut .skHang>input{flex:1 1 90px!important}#skP{width:calc(100vw - 12px);bottom:6px;padding:8px 10px}body.sk #cot,body.sk #btnShow{bottom:auto}body.sk #touch{bottom:calc(var(--skh,200px) + 16px)}body.sk[data-sk=chup] #skNut{flex-wrap:nowrap;overflow-x:auto;padding-bottom:3px}body.sk[data-sk=chup] #skNut button{flex:0 0 auto}body.sk[data-sk=gameshow] #cot,body.sk[data-sk=gameshow] #btnShow,body.sk[data-sk=chup] #cot,body.sk[data-sk=chup] #btnShow{display:none!important}body.sk #btnShow{top:10px}body.sk #cot{top:52px}#skCau{font-size:17px}#skNoi{font-size:15px}}
@media (max-height:460px){body.sk:not(.skan) #touch,body.sk[data-sk=gameshow] #touch{display:none!important}body.skan #touch{right:84px;bottom:14px}body.sk[data-sk=chup] #skNut{flex-wrap:nowrap;overflow-x:auto}body.sk[data-sk=chup] #skNut button{flex:0 0 auto}body.sk[data-sk=chup] #skNoi{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-height:0}#skP{padding:6px 10px;bottom:4px;width:min(640px,calc(100vw - 130px))}#skCau{font-size:16px;margin:2px 0 5px}#skTl{gap:5px}#skTl button{min-height:40px;font-size:14px;padding:3px 10px}#skNoi{font-size:14px;margin:2px 0}#skNut button{background:#2a45aa}#skNut .chu{min-height:34px;min-width:33px}}
`; document.head.append(css);
  document.body.insertAdjacentHTML('beforeend', `<div id="skP" role="region" aria-label="Sân khấu"><div id="skDau"><button type="button" id="skVe">‹ Quay lại</button><span id="skTenCon"></span><span id="skTen"></span><span id="skDiem"></span><span class="xa"><button type="button" id="skTiep" style="display:none">Tiếp ▸</button><button type="button" id="skGiong" title="Giọng đọc"></button><button type="button" id="skVo" title="Tiếng vỗ tay, reo hò" aria-label="Tiếng vỗ tay, reo hò">👏</button><button type="button" id="skAn" title="Ẩn bảng này để nhìn cho rõ">▾ Ẩn</button><button type="button" id="skThoat">✕ Thoát</button></span></div>
  <div id="skGio"><i></i></div><div id="skNoi" aria-live="polite"></div><div id="skO"></div><div id="skCau"></div><div id="skTl"></div><div id="skNut"></div><button type="button" id="skHien">▴ Hiện bảng</button></div>
<div class="mod" id="skBox"><div class="card"><h2>🎭 Sân khấu trường</h2><p class="note">Mái che, giàn đèn, phông và khán giả chỉ hiện ra khi có chương trình. Trời chuyển sang hoàng hôn.</p>
  <div class="ds"><button type="button" data-ct="gameshow"><span>🎤</span>Đêm hội tri thức<small>gameshow 3 vòng, tối đa 4 người thi: khởi động, ô chữ và chiếc nón, về đích</small></button><button type="button" data-ct="chup"><span>📸</span>Chụp ảnh kỉ niệm<small>ảnh chung ghép dần, mỗi người tự đứng vào</small></button><button type="button" data-ct="canhac"><span>🎵</span>Ca nhạc<small>đèn màu nhấp nháy theo nhịp</small></button><button type="button" data-ct="le"><span>🎓</span>Buổi lễ<small>tổng kết, khai giảng: sửa chữ trên phông</small></button><button type="button" data-ct="video"><span>🎬</span>Chiếu video<small>phông xanh thành màn hình</small></button></div>
  <h3>Khán giả và phông</h3><label>Số người xem <select id="skKhan"><option value="0">không có</option><option value="60">60</option><option value="120">120</option><option value="260">260</option><option value="450">450</option></select></label>
  <label>Phông của <select id="skPc"><option value="gameshow">gameshow</option><option value="canhac">ca nhạc</option><option value="le">buổi lễ</option></select></label><label>Dòng trên <input type="text" id="skP1" maxlength="60"></label><label>Chữ to <input type="text" id="skP2" maxlength="40"></label><label>Dòng dưới <input type="text" id="skP3" maxlength="60"></label>
  <div class="row" style="margin-top:10px"><button type="button" class="ghost" id="skDong">Đóng</button></div></div></div>`);
  if (CHI) $('skP').append(chonCho());   // link chỉ xem : nút chọn chỗ đứng luôn hiện cạnh nút mở bảng
  new ResizeObserver(() => document.body.style.setProperty('--skh', $('skP').offsetHeight + 'px')).observe($('skP'));
  const napPhong = () => { const c = $('skPc').value, x = { ...PHONG_MAC[c], ...(REG.chu[c] || {}) }; $('skP1').value = x.tren; $('skP2').value = x.to; $('skP3').value = x.duoi; };
  $('skPc').addEventListener('change', napPhong); for (const [id, t] of [['skP1', 'tren'], ['skP2', 'to'], ['skP3', 'duoi']]) $(id).addEventListener('input', e => { const c = $('skPc').value; (REG.chu[c] ||= {})[t] = e.target.value; luu(); if (ct === c && manHinh < .5) phongMac(); });
  $('skKhan').value = String(REG.khan); $('skKhan').addEventListener('change', e => { REG.khan = +e.target.value; luu(); xepKhan(); });
  $('skDong').addEventListener('click', () => ctx.closeModal('skBox')); for (const b of document.querySelectorAll('#skBox [data-ct]')) b.addEventListener('click', () => { ctx.closeModal('skBox'); if (b.dataset.ct === 'chup') AC.moBang(); else batDau(b.dataset.ct); });
  // ẩn / hiện bảng : khi đang ẩn mà gameshow cần bạn chọn thì nút đổi màu để gọi
  const goiBang = () => { const c = ct === 'gameshow' && $('skP').classList.contains('an') && !!document.querySelector('#skTl button:not(:disabled), #skNut button:not(:disabled), #skO input'); $('skHien').classList.toggle('goi', c); $('skHien').textContent = c ? '▴ Đến lượt bạn' : '▴ Hiện bảng'; };
  function anBang(v) { $('skP').classList.toggle('an', v); document.body.classList.toggle('skan', v); goiBang(); }
  for (const [n, v] of [['skAn', true], ['skHien', false]]) $(n).addEventListener('click', e => { e.currentTarget.blur(); anBang(v); });
  for (const n of ['skTl', 'skNut', 'skO']) new MutationObserver(goiBang).observe($(n), { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled'] });
  $('skThoat').addEventListener('click', () => tat()); $('skTiep').addEventListener('click', () => bo?.());
  const veGiong = () => { $('skGiong').textContent = REG.giong ? '🔊' : '🔇'; }; veGiong(); $('skGiong').addEventListener('click', () => { REG.giong = !REG.giong; luu(); veGiong(); if (!REG.giong) window.speechSynthesis?.cancel(); });
  const veVo = () => { const b = $('skVo'); b.style.opacity = REG.voTay ? '' : '.55'; b.style.background = REG.voTay ? '' : 'linear-gradient(to top right, transparent 46%, #ff5a5a 46% 54%, transparent 54%)'; b.setAttribute('aria-pressed', REG.voTay); AM.khanGia(REG.voTay); }; veVo(); $('skVo').addEventListener('click', () => { REG.voTay = !REG.voTay; luu(); veVo(); });
  const PH = initPhim({ ctx, $, mayVideo, nguon: () => hang?.goc || nguon, chieuLink, phatHang, laKhach: () => !!khach });
  const TENCT = { gameshow: '🎤 Đêm hội tri thức', canhac: '🎵 Ca nhạc', le: '🎓 Buổi lễ', video: '🎬 Chiếu video', chup: '📸 Chụp ảnh kỉ niệm' };
  function phanUI() {   // phần nút riêng của mỗi chương trình
    $('skTen').textContent = TENCT[ct] || ''; $('skDiem').textContent = ''; $('skNoi').textContent = ''; $('skCau').style.display = 'none'; $('skTl').textContent = ''; $('skO').style.display = 'none'; $('skGio').style.display = 'none'; const N = $('skNut'); N.textContent = ''; dongCon();
    if (CHI) { N.innerHTML = '<button type="button" id="skDungV">⏯ Phát / dừng</button>'; $('skDungV').addEventListener('click', phatDung); return; }
    if (khach) { $('skNoi').textContent = `${CH.ten(khach)} mở chương trình này. Bạn đi lại thoải mái.`; if (coMay()) { N.innerHTML = '<button type="button" id="skDungV">⏯ Phát / dừng (máy bạn)</button>'; $('skDungV').addEventListener('click', phatDung); PH.gan(N); if (ct === 'canhac') { const b = document.createElement('button'); b.type = 'button'; b.textContent = '🔗 Chia sẻ link'; b.addEventListener('click', chiaSeCa); N.append(...moCon({ e: ['✨ Chỉnh hiệu ứng sân khấu', d => d.append(chonCho(), nutTruoc(), nutNhom(), nutDem())] }), b); veNhip(); veDem(); } } return; }
    if (ct === 'canhac') {
      const cs = document.createElement('button'); cs.type = 'button'; cs.id = 'skCs'; cs.className = 'skChinh'; cs.title = 'Link mở thẳng đêm ca nhạc với bài đang chọn'; cs.textContent = '🔗 Chia sẻ link'; cs.addEventListener('click', chiaSeCa);
      N.append(...moCon({
        t: ['🥁 Chỉnh tempo', d => { d.innerHTML = '<span id="skTocDo" role="group" aria-label="Bài nhanh hay chậm" style="display:flex;gap:4px"><button type="button" data-l="cham">🐢 Chậm</button><button type="button" data-l="vua">Vừa</button><button type="button" data-l="nhanh">🐇 Nhanh</button></span><label class="skNhipO">Nhịp <input type="range" id="skBpm" min="60" max="170" step="1"><output id="skBpmV" style="white-space:nowrap"></output></label><button type="button" id="skGo">🥁 Gõ nhịp</button><button type="button" id="skNghe" title="Nghe bài hát khoảng 12 giây rồi tự tính nhịp"></button><button type="button" id="skDem" style="display:none" title="Đếm nhịp chậm đi một nửa hoặc nhanh gấp đôi"></button><span id="skNgheCo" style="display:none;gap:6px;flex-wrap:wrap"><button type="button" data-n="tab" style="background:#1d7a55">🖥 Tiếng của tab này</button><button type="button" data-n="mic" style="background:#1d7a55">🎤 Micro</button></span>'; }],
        e: ['✨ Chỉnh hiệu ứng sân khấu', d => { d.append(chonCho(), chonMan(), nutTruoc(), nutNhom(), nutDem()); const b = document.createElement('button'); b.type = 'button'; b.id = 'skBoV'; b.style.display = 'none'; b.title = 'Cất video, chỉ còn ban nhạc'; b.textContent = '🎤 Cất video'; b.addEventListener('click', boPhim); d.append(b); }],
        v: ['🎬 Chọn video', nutVideo] }), cs);
      $('skTocDo').addEventListener('click', e => { const l = e.target.dataset.l; if (!l) return; const d = doDuoc && doDuoc.m === maBai() ? [doDuoc.b, doDuoc.b / 2, doDuoc.b * 2].find(b => b >= 60 && b <= 170 && loaiNhip(b) === l) : 0; datNhip(d || NHIP[l]); nhoNhip(); });
      $('skNghe').addEventListener('click', bamNghe); $('skNgheCo').addEventListener('click', e => { const n = e.target.dataset.n; if (n) doNhip(n); }); $('skDem').addEventListener('click', () => { doDuoc.b = +$('skDem').dataset.b; datNhip(doDuoc.b); nhoNhip(); }); veNhip(); veDem();
      $('skBpm').addEventListener('input', e => { datNhip(+e.target.value); nhoNhip(); });
      let g = []; $('skGo').addEventListener('click', () => { const n = performance.now(); g = g.filter(x => n - x < 4000); g.push(n); if (g.length > 2) { datNhip(60000 * (g.length - 1) / (n - g[0])); nhoNhip(); } den.nhip = Math.round(den.nhip); }); }
    if (ct === 'video') { nutVideo(N); $('skHangLuu').append(chonMan(), nutTruoc()); $('skNoi').textContent = 'Dán link video, playlist YouTube, hoặc chọn video trong máy. Phím P: phát / dừng. ' + (CH.toi ? 'Ai trong trường cũng vào xem được.' : 'Chỉ mình bạn xem thấy.'); }
  }
  // menu con trong bảng ca nhạc (anh LE) : mỗi nút mở một nhóm, « ‹ Quay lại » về hàng nút chính
  function dongCon() { $('skP').classList.remove('con'); for (const e of $('skNut').children) { if (e.classList.contains('skCon')) e.classList.remove('mo'); else e.style.display = ''; } }
  function moCon(M) {
    const nut = [], con = [];
    for (const [k, [ten, dung]] of Object.entries(M)) {
      const b = document.createElement('button'), d = document.createElement('div'); b.type = 'button'; b.className = 'skChinh'; b.id = 'skMo_' + k; b.textContent = ten; b.setAttribute('aria-controls', d.id = 'skCon_' + k); d.className = 'skCon'; nut.push(b); con.push(d);
      $('skNut').append(d); dung(d); b.addEventListener('click', () => { for (const e of $('skNut').children) if (e !== d && !e.classList.contains('skCon')) e.style.display = 'none'; d.classList.add('mo'); $('skTenCon').textContent = ten; $('skP').classList.add('con'); $('skVe').focus({ preventScroll: true }); });
    }
    return [...nut, ...con];
  }
  $('skVe').addEventListener('click', dongCon);
  function nutVideo(N) {   // các nút của máy chiếu, chung cho hai chương trình
      N.innerHTML = '<div class="skHang"><label class="nut" style="cursor:pointer;background:#2a45aa;border-radius:10px;padding:9px 14px">📁 Chọn video<span class="skDai"> trong máy</span><input type="file" id="skF" accept="video/*,audio/*" hidden></label><input type="text" id="skUrl" placeholder="hoặc dán link YouTube, playlist, SoundCloud, Suno, Dropbox, .mp3, .mp4"></div><div class="skHang" id="skHangLuu"></div><div class="skHang"><button type="button" id="skMo" title="Chiếu link vừa dán">▶ Chiếu</button><button type="button" id="skDungV" title="Phát / dừng" aria-label="Phát / dừng">⏯</button><button type="button" id="skTruoc" title="Chạy lại video trước" aria-label="Chạy lại video trước">⏮<span class="skDai"> Trước</span></button><span id="skHgSo" style="white-space:nowrap"></span><button type="button" id="skSau" title="Video sau" aria-label="Video sau">⏭<span class="skDai"> Sau</span></button><button type="button" id="skLap" title="Hết video thì tự chiếu lại từ đầu"></button></div>';
      $('skUrl').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('skMo').click(); } });
      veLap(); $('skLap').addEventListener('click', () => { REG.lap = !REG.lap; luu(); veLap(); veHang(); });
      $('skTruoc').addEventListener('click', videoTruoc); $('skSau').addEventListener('click', () => nhayMuc(1)); veHang();
      $('skF').addEventListener('change', e => { const f = e.target.files[0]; if (f) { lanDs++; hang = null; ghiXem({ f }); chieu(URL.createObjectURL(f), f); } }); $('skMo').addEventListener('click', () => { const u = $('skUrl').value.trim(); if (u) chieuLink(u); else if (nguon) mayVideo()?.chay(); else { ctx.indice('Dán link hoặc chọn video trong máy trước đã.', 3000); $('skUrl').focus(); } }); $('skDungV').addEventListener('click', phatDung); PH.gan(N);
  }
  const LOI_YT = { cam: ['Video này không cho chiếu ở trang khác', 'Chủ video đã khóa. Bạn thử video khác nhé.'], hong: ['Không mở được video này', 'Link sai, hoặc video đã bị xóa'] };
  const phatDung = () => { if (yt?.co) yt.dung(); else if (video) video.paused ? video.play() : video.pause(); };
  { const b = document.createElement('button'); b.type = 'button'; b.id = 'cbPhat'; b.textContent = '⏯ Phát / dừng'; b.style.display = 'none'; b.addEventListener('click', e => { e.stopPropagation(); phatDung(); }); $('cbBtns').append(b); }   // khi đeo kính nhựa
  // hàng phát : playlist YouTube hoặc cả một danh sách đã lưu. Máy người mở giữ hàng, người xem chỉ nhận từng video một
  let hang = null, lanDs = 0, loiLien = 0;   // hang = { ds: [link gọn], i, goc: link playlist }
  // ⏮ : các video đã chiếu trong chương trình này. Mỗi mục là { l: link } hoặc { f: file trong máy } hoặc một hàng phát (nhớ luôn bài đang dở)
  let dangXem = null, daXem = [];
  function ghiXem(x) { if (dangXem && dangXem !== x && !(x.l && x.l === dangXem.l)) { daXem.push(dangXem); if (daXem.length > 50) daXem.shift(); } dangXem = x; veHang(); }
  function videoTruoc() {
    if (khach) return; if (hang && (hang.i || REG.lap && hang.ds.length > 1)) return nhayMuc(-1);
    const x = !nguon && dangXem ? dangXem : daXem.pop(); if (!x) { const m = mayVideo(); m?.tua(0); m?.chay(); return; }   // chưa có video nào trước đó : chạy lại từ đầu
    dangXem = null; if (x.ds) phatHang(x.ds, x.i, x.goc); else if (x.f) { lanDs++; hang = null; ghiXem(x); chieu(URL.createObjectURL(x.f), x.f); } else chieuLink(x.l);
  }
  const conTiep = () => !!(REG.lap || hang && hang.i + 1 < hang.ds.length);
  function phatMuc(i) { hang.i = i; veHang(); chieuLink(moLink(hang.ds[i]), true, true); }
  const nhayMuc = d => { if (!hang) return; loiLien = 0; const n = hang.ds.length, i = hang.i + d; if (REG.lap) phatMuc((i + n) % n); else if (i >= 0 && i < n) phatMuc(i); };
  function phatHang(ds, i = 0, goc = null) { if (!ds.length) return; lanDs++; loiLien = 0; hang = { ds, i, goc }; ghiXem(hang); phatMuc(i); }
  function veHang() { if (!$('skTruoc')) return; $('skTruoc').disabled = !dangXem; $('skHgSo').style.display = hang ? '' : 'none'; if (!hang) { $('skSau').disabled = true; return; } $('skHgSo').textContent = `📃 ${hang.i + 1} / ${hang.ds.length}`; $('skSau').disabled = !REG.lap && hang.i + 1 >= hang.ds.length; }
  async function moDs(list, v) {
    const l = ++lanDs; video?.pause(); nguon = null; hang = null; veHang(); taoManYT(); phong.chu('Đang mở playlist…'); dangDoc = true; const ids = await yt.docDs(list).catch(() => null); if (l === lanDs) dangDoc = false; if (l !== lanDs || !coMay()) return;
    if (ids?.length) return phatHang(ids.map(x => 'yt:' + x), Math.max(0, ids.indexOf(v)), linkDs(list));
    if (v) { ctx.indice('Không đọc được playlist này, chỉ chiếu video trong link.', 4000); return chieuLink('https://youtu.be/' + v); } if (ct === 'canhac') { boPhim(); return ctx.indice('Không mở được playlist này: riêng tư, hoặc link sai.', 4000); } phong.chu('Không mở được playlist này', 'Playlist riêng tư, hoặc link sai');
  }
  // video lỗi : đang phát hàng thì sang video kế
  function loiPhim(...chu) { if (!coMay()) return; phong.chu(...chu); if (ct === 'canhac' && !khach && !hang) { const n = nguon; setTimeout(() => { if (ct === 'canhac' && nguon === n) boPhim(); }, 4000); } if (khach || !hang || ++loiLien >= Math.min(8, hang.ds.length)) return; const h = hang, i = hang.i; setTimeout(() => { if (coMay() && hang === h && h.i === i && conTiep()) phatMuc((i + 1) % h.ds.length); }, 1500); }
  // hết video : còn hàng thì phát tiếp, đang bật 🔁 thì quay lại từ đầu (người xem chung theo người mở), không thì vỗ tay. Trả về true nếu hết hẳn
  function hetPhim() {
    if (!coMay()) return false; if (!khach && !hang && dsCho?.v === nguon) { const d = dsCho; dsCho = null; tiepDs(d); return false; } if (khach ? CH.trangThai()?.lap : conTiep()) { if (!khach) { loiLien = 0; if (hang && hang.ds.length > 1) phatMuc((hang.i + 1) % hang.ds.length); else { const m = mayVideo(); m?.tua(0); m?.chay(); } } return false; }
    khan.vo(4); if (ct === 'canhac' && !khach) { const n = nguon; setTimeout(() => { if (ct === 'canhac' && nguon === n) boPhim(); }, 0); } return true;
  }
  // màn hình ở xa trên trời : tâm (Hammer), rộng, huong = quay sang bên (độ), cui = cúi xuống phía khán giả (độ)
  function manXa() {
    const F = CHO.manXa, a = F.huong * RAD, b = F.cui * RAD; F.truc = { T: H2T(F.x, F.y, F.z), P: H2T(Math.sin(a), -Math.cos(a), 0), L: H2T(-Math.cos(a) * Math.sin(b), -Math.sin(a) * Math.sin(b), Math.cos(b)), N: H2T(-Math.cos(a) * Math.cos(b), -Math.sin(a) * Math.cos(b), -Math.sin(b)) }; return F;
  }
  const manHien = () => (kieuMan() === 'tren' ? CHO.manTren : kieuMan() === 'kin' ? CHO.manKin : kieuMan() === 'phong' ? CHO.manPhong : kieuMan() === 'xa' ? manXa() : ct === 'canhac' && REG.nhay ? CHO.manCao : CHO.man), gocChieu = () => { const F = manHien(); if (F.truc) { const { T, P: p, L: l } = F.truc, a = F.rong / 2, b = a * 9 / 16, g = (i, j) => T.clone().addScaledVector(p, i * a).addScaledVector(l, j * b); return [g(-1, 1), g(1, 1), g(-1, -1)]; } return [[F.y1, F.z1], [F.y0, F.z1], [F.y1, F.z0]].map(([a, b]) => H2T(F.x - 1, a, b)); };
  const taoManYT = () => { yt ||= taoYT({ camera, canvas: ctx.canvas, goc: gocChieu() }); };
  const veLap = () => { const b = $('skLap'); if (!b) return; b.setAttribute('aria-pressed', REG.lap); b.style.background = REG.lap ? '#b9791c' : ''; b.textContent = REG.lap ? '🔁 Đang lặp' : '🔁 Lặp lại'; };
  function chieuLink(u, chay = true, trongHang = false) {
    if (!trongHang) { lanDs++; hang = null; veHang(); }
    const y = window.__nhac?.docLink?.(u), D = !khach && !trongHang && docDs(u);
    if ((D || y?.l === 'yt') && ctx.vr.on && !ctx.vr.cb) return ctx.indice('Ở chế độ VR này thì chưa xem được YouTube trên phông.', 3500);
    if (D) return moDs(D, y?.v);
    if (y?.l === 'yt') {
      if (!trongHang && !khach) ghiXem({ l: u });
      video?.pause(); const t = /[?&](?:t|start)=(\d+)/.exec(u)?.[1]; taoManYT(); phong.chu('Đang mở YouTube…');
      nguon = 'yt:' + y.v; if (yt.co && chay && yt.doiPhim(y.v, +t || 0)) return; return yt.chieu(y.v, t, { tuChay: chay, khiLoi: k => loiPhim(...LOI_YT[k]), khiHet: hetPhim }).catch(() => { yt.tat(); if (coMay()) phong.chu('Không tải được YouTube', 'Kiểm tra mạng rồi thử lại'); });
    }
    const su = docSuno(u);
    if (su?.ngan) return ctx.indice('Link rút gọn của Suno không đọc được. Bạn mở link đó, đợi trang bài hát hiện ra rồi chép địa chỉ suno.com/song/… ở thanh địa chỉ nhé.', 9000);
    if (su) {
      if (ctx.vr.on && !ctx.vr.cb) return ctx.indice('Ở chế độ VR này thì chưa nghe được Suno.', 3500);
      if (!trongHang && !khach) ghiXem({ l: su.l }); video?.pause(); taoManYT(); phong.chu(tenSuno(su.l), '🎵 Suno'); nguon = su.l; return yt.chieuSuno(su.id, { tuChay: chay, khiHet: hetPhim });
    }
    const sc = docSC(u);
    if (sc?.sai) return ctx.indice('Link SoundCloud này không phải một bài hát. Bạn mở đúng bài (hoặc playlist) rồi chép link nhé.', 6000);
    if (sc) {
      if (ctx.vr.on && !ctx.vr.cb) return ctx.indice('Ở chế độ VR này thì chưa nghe được SoundCloud.', 3500);
      if (sc.ngan) { const l = lanDs; ctx.indice('Đang tìm bài hát SoundCloud…', 3000); return hoiSC(sc.ngan).then(k => { if (l !== lanDs || !coMay()) return; if (k) chieuLink(k.l, chay, trongHang); else ctx.indice('Không đọc được link rút gọn này. Bạn mở bài đó trên trình duyệt rồi chép địa chỉ soundcloud.com/… nhé.', 8000); }); }
      if (!trongHang && !khach) ghiXem({ l: sc.l }); video?.pause(); taoManYT(); phong.chu('Đang mở SoundCloud…', '🎵'); nguon = sc.l; return yt.chieuSC(sc.l, { tuChay: chay, khiHet: hetPhim, khiLoi: () => loiPhim('Không mở được bài SoundCloud này', 'Link sai, bài riêng tư, hoặc chủ bài không cho nghe ở trang khác') });
    }
    let L; try { L = new URL(u); } catch {} if (L?.protocol !== 'https:') return ctx.indice('Link phải bắt đầu bằng https://');
    if (/(^|\.)dropbox\.com$/.test(L.hostname)) { L.hostname = 'dl.dropboxusercontent.com'; L.searchParams.delete('dl'); }   // link chia sẻ Dropbox → link thẳng tới file
    if (!trongHang && !khach) ghiXem({ l: u }); chieu(L.href);
  }
  // mp3 và các tệp chỉ có tiếng : màn hình hiện tên bài. Thử lấy tệp kiểu cho phép nghe nhịp trước ; trang chứa nhạc không cho thì nghe thường
  let tepNhac = false, tenF = ''; const tenTep = u => { let t = tenF; if (!t) { t = new URL(u).pathname.split('/').pop(); try { t = decodeURIComponent(t); } catch {} } return t.replace(/\.\w{2,4}$/, '').replace(/[_+]+/g, ' ').trim().slice(0, 60) || 'Bài hát'; };
  const laNhac = () => { tepNhac = true; phong.chu(tenTep(nguon), '🎵'); };
  function chieu(u, f = null) {
    yt?.tat();
    if (!video) { video = document.createElement('video'); video.playsInline = true; video.addEventListener('loadedmetadata', () => { if (!video.videoWidth && !tepNhac) laNhac(); }); video.addEventListener('ended', () => { if (hetPhim()) phong.chu('Hết phim', 'Cảm ơn các bạn đã xem'); }); }
    if (video.src?.startsWith('blob:')) URL.revokeObjectURL(video.src); tenF = f?.name || ''; tepNhac = f ? /^audio\//.test(f.type) : /\.(mp3|m4a|aac|ogg|oga|opus|wav|flac)$/i.test(new URL(u).pathname); video.crossOrigin = 'anonymous'; video.src = u; nguon = u; manHinh = 1; if (tepNhac) laNhac(); if (CH.toi && !linkChung(u)) ctx.indice('Chỉ mình bạn thấy video này. Muốn mọi người cùng xem thì dùng link YouTube, SoundCloud, Suno hoặc Dropbox.', 6000); video.onerror = () => { if (tepNhac && video.crossOrigin && !f) { video.crossOrigin = null; video.src = u; video.play().catch(() => {}); return; } if (tepNhac) loiPhim('Không mở được bài này', 'Link sai, hoặc trang chứa bài hát không cho nghe'); else loiPhim('Không chiếu được video này', 'File hỏng, hoặc trang chứa video không cho lấy hình'); }; video.play().catch(() => {});
  }
  // kéo chuột / nhìn quanh khi chuột đang hiện
  let keo = null; ctx.canvas.addEventListener('pointerdown', e => { if (ct && e.pointerType === 'mouse' && !document.pointerLockElement) keo = [e.clientX, e.clientY]; });
  addEventListener('pointermove', e => { if (!keo || !ct) return; P.yaw += (e.clientX - keo[0]) * .2; P.pitch = Math.max(-80, Math.min(80, P.pitch + (e.clientY - keo[1]) * .2)); keo = [e.clientX, e.clientY]; }); addEventListener('pointerup', () => { keo = null; });
  function phim(e) {
    if (!ct) return false; if (coMay() && nguon && e.code === 'KeyP') { if (!e.repeat) phatDung(); return true; } if (e.code === 'Enter' && bo) { bo(); return true; }
    if (khach && !dangChoi) return false;
    if (S.phim?.(e)) return true; if (AC?.phim(e)) return true;
    if (e.code === 'Space' && bo) { bo(); return true; }
    return ct === 'gameshow' || ct === 'chup' ? !/^(Alt|Key[BHLMU]|F\d|Arrow|Enter|Escape|Shift|Control)/.test(e.code) && !(ct === 'chup' && /^Key[WASD]$/.test(e.code)) : /^Digit/.test(e.code);
  }
  const MU_ = () => ctx.MU?.();
  const S = { ctx, THREE, H2T, CHO, REG, cho, kiem, noi, khan, den, AM, may, moMan, themNguoi, boNguoi, $, phim: null, get luot() { return luot; }, get phong() { return phong; }, get nhom() { return nhom; }, get kg() { return kg; }, get tg() { return tg; }, man: v => { manHinh = v; }, phongMac, tat, dangMo: () => !!ct,
    // nhiều người thi (do_vui.js)
    gio: () => CH.gio(), uid: () => MU_()?.uid || null, chung: () => !!CH.toi && !!MU_()?.R, dangChoi: () => dangChoi, xinChoi: () => CH.xinChoi(), traLoi: u => CH.traLoi(u), guiTra: (k, c, s) => CH.gui(k, c, s), xin: () => CH.xin(), xinVao: () => CH.xin(true), thoiXin: () => CH.xin(false),
    vaoGhe(i) { const cu = dangChoi; dangChoi = i >= 0; document.body.dataset.sk = dangChoi ? 'gameshow' : 'gsxem'; if (dangChoi) { ctx.libererSouris(); anBang(false); dat(i ? CHO.doi[i - 1] : CHO.toi, i === 3 || !i ? 228 : 132, innerHeight < 460 ? -17 : -8); } else if (cu) dat([-690, 755, 22], 0, 3); } };
  Object.defineProperty(S, 'V', { get: () => V });
  const ranh = () => !!AV.lib && !ctx.vr.on && !!MU_()?.daVao && $('ov').style.display === 'none' && !coBang();
  AC = initAnhChung({ ...ctx, S, batDau, ranh, RAD, giu: l => l === luot, phongVe: p => { phong.phong(p); manHinh = 0; }, datToi: v => { kDich = v ? 1 : 0; } });
  CH = initChung({ ctx, REG, $, luu, ct: () => ct, batDau, tat, tiep, docTrangThai, apDung, ranh,
    soNguoi: n => { const t = (TENCT[ct] || '') + (n ? ` · 👥 ${n} người cùng xem` : ''); if ($('skTen').textContent !== t) $('skTen').textContent = t; } });
  return { CH, theo, chan, image, anhSang, tat, phim, batDau, moLinkCa, moBang: () => { napPhong(); ctx.openModal('skBox'); }, S, REG, AC, get actif() { return !!ct; }, get ct() { return ct; }, get khoa() { return ct === 'gameshow' && (!khach || dangChoi); }, get may() { return may.dat || AC.may; }, get huongDi() { return AC.may ? AC.may.yaw : null; }, get giauToi() { return !!may.dat || AC?.giauToi; }, get k() { return k; }, set kNgay(v) { k = kDich = v; }, den, get kg() { return kg; }, chieuLink, get yt() { return yt; }, set ytLoa(v) { ytLoa = v; },
    get coPhim() { return coMay() && !!nguon && mayVideo()?.st !== 0; },   // đang chiếu video của chương trình : loa trường im trên máy này (nhac.js)
    get phimTroi() { return phimTroi() ? { yt: yt?.co ? yt : null, tex: yt?.co ? null : phong.tex, ten: mayVideo()?.ten || 'Đêm ca nhạc' } : null; },   // video của chương trình chiếu trên trời (nhac_troi.js)
    get gocLoa() { return manNay === 'loa' ? gocMan ||= gocChieu() : null; } };   // màn cho video của loa trường (nhac_troi.js)
}
