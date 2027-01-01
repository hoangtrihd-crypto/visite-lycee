// Visite du lycée — VERSION 37 (v36 + cả thành phố Hải Dương nối liền map trường : thanh_pho.js, tp/, outils/thanh_pho/)
// Visite du lycée — VERSION 34 (v33 + hội thao : học sinh đứng kín hành lang nhìn xuống sân : hoi_thao.js, khan_dai.js)
// Visite du lycée — VERSION 32 (v31 + bầu trời xanh mây trắng, chọn được trong Cài đặt : troi/, outils/troi_xanh.py)
// Visite du lycée — VERSION 31 (v30 + hồ Bạch Đằng đúng kích thước thật, bầu trời nét, chân trời thẳng : ho/, outils/ho_that.py)
// Visite du lycée — VERSION 30 (v29 + sân khấu : gameshow, ca nhạc, lễ, chụp ảnh chung, khán giả, trời hoàng hôn : san_khau.js)
// Visite du lycée — VERSION 29 (v28 + cửa sổ, cửa lớp 3D, tường đục lỗ, phòng học bên trong : cua_lop.js, cua/)
// Visite du lycée — VERSION 28 (v27 + hai trụ cổng trường theo ảnh cũ : tru_cong.js, cong/)
// Visite du lycée — VERSION 12 (v11 + chơi nhiều người : thấy nhau, chat, mời đánh cờ qua mạng — multi.js)
// Visite du lycée — VERSION 11 (v9 + cờ tướng dans la map : table posée où l'on veut, deux joueurs assis)
// Visite du lycée — VERSION 9 (v7 + jeu de đá cầu n'importe où dans la map, interface en vietnamien)
// Visite du lycée — VERSION 7 (v6 + personnage du joueur, vue à la 3e personne)
// Visite du lycée — VERSION 2 (lumière précalculée : soleil, ciel et rebonds calculés à l'avance pour plusieurs heures)
// Visite du lycée — moteur de déplacement et rendu (Three.js).
// Coordonnées : la physique travaille en unités Hammer (Z vers le haut, 1 unité ≈ 2,5 cm),
// le rendu Three.js utilise (x, z, -y).
import { datGio } from './gio_toi.js';
import { denTheoGio } from './den_pho.js';   // đèn đường ngoài phố, sáng khi trời tối
import { initGiu } from './giu.js';
import * as THREE from 'three';
import { chargerBiblio, construire, lireConfig, taiDongTac } from './perso.js';
import { initDaCau } from './dacau.js';
import { initCoTuong } from './cotuong_map.js';
import { initMulti } from './multi.js';
import { initTables } from './tables.js';
import { initThongSo } from './thongso.js';
import { initTruong } from './truong.js';
import { initChiaSe } from './chiase.js';
import { initBai } from './bai/bai_map.js';
import { DEN, DEN_GLSL } from './khan_gia.js';   // v30 : đèn sân khấu chiếu lên bản đồ
import { initSanKhau } from './san_khau.js';
import { initHoiThao } from './hoi_thao.js';
import { MOI } from './ban.js';   // /v37/ giữ bản cũ quanh trường, /v38/ bản đã chỉnh
import * as CVA from './chu_van_an.js';   // v38 : nóc trường, tường và cổng sau, dãy nhà Chu Văn An
import * as TCG from './truoc_cong.js';   // đường đôi Thanh Niên trước cổng trường
import { taoCheKhuat } from './che_khuat.js';
import { taiThanhPho, dungThanhPho, boVe, boCham, taiDoi, doiHinh, doiKhoi, hop, cachTruong, VUNG_TRUONG } from './thanh_pho.js';
import { boCay as TN_boCay } from './cong_trinh/thanh_nien.js';
import * as QTR from './cong_trinh/quanh_truong.js';   // cây đứng trong nền nhà mới
import { suaTang2, baoXiMang, boKhoiT2, KHOI_T2 } from './tang2.js';   // tầng 2 : khu đang sửa thành lớp học
import { KHOI_LOP } from './xep_lop.js';   // bàn ghế, bục giảng các phòng học tòa 3 tầng
import { initTrenCao } from './tren_cao.js';   // v37
import { initTheThao } from './the_thao.js';   // v35
import { DU, GIO_NUONG } from './nuong_du.js';
import { taoHieuUng } from './hieu_ung.js';
import { bangThu } from './bang_thu.js';
import { VUNG } from './thanh_pho.js';   // ?vung=ngasau : bảng thử ánh sáng   // sương sớm, tia nắng, lóa (Cài đặt → Hiệu năng)   // ánh sáng thành phố nướng sẵn
import { initDuaXe } from './dua_xe.js';   // đua xe đạp trên phố
import { initXem, initSpectateur } from './xem.js';   // v22 : 📺 phát màn hình cho khán giả

const $ = id => document.getElementById(id);
let DC = null, CT = null, MU = null, TB = null, TR = null, CS = null, BAI = null, SK = null, HT = null, TT = null, XM = null, XS = null;   // CS : chia sẻ (v19)   // BAI : đánh bài (v18)   // CT : cờ tướng (v11)   // v9 : jeu de đá cầu (dacau.js), créé plus bas
// v7 : la map, ses textures et ses cartes de lumière sont celles de la v6 (pas de copie)
const D = '../v14/';   // v20 = v19 + ghế đá có chữ (ghe_da.js) ; v19 = v17 + chia sẻ ; v17 : bản đồ, ánh sáng, texture, vis dùng chung với v14 (không chép lại 85 MB)
// réglages d'image (panneau Réglages), gardés d'une visite à l'autre
const FX_DEF = { direct: 1, indirect: 1, bright: 1, contrast: 1, sat: 1, fov: 75 };
const FX = { ...FX_DEF };
try { Object.assign(FX, JSON.parse(localStorage.getItem('lycee-fx') || '{}')); } catch {}
FX.fov = Math.min(100, Math.max(40, +FX.fov || FX_DEF.fov)); if (window.__chi) FX.fov = 80;
const POST = { uCon: { value: FX.contrast }, uSat: { value: FX.sat } };
// contraste et saturation : ajoutés à la fin de chaque shader
function postPatch(sh) {
  Object.assign(sh.uniforms, POST);
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uCon, uSat;')
    .replace('#include <colorspace_fragment>', '#include <colorspace_fragment>\n{ vec3 c = (gl_FragColor.rgb - 0.5) * uCon + 0.5; float l = dot(c, vec3(.2126, .7152, .0722)); gl_FragColor.rgb = clamp(mix(vec3(l), c, uSat), 0.0, 1.0); }');
}
function patchPost(m) { const prev = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { prev?.call(m, sh, r); postPatch(sh); }; return m; }
const EXT = [16, 16, 36];          // demi-taille du joueur (boîte CS 1.6 : 32×32×72)
const EYE = window.__chi ? 60 : 28;   /* link chỉ xem ca nhạc : mắt cao hơn đầu người xem, theo góc anh LE chọn */                    // hauteur des yeux au-dessus du centre (64 au-dessus des pieds)
const STEP = 18, GRAV = 800, JUMP = 268, WALK = 125, RUN = 210, FLY = 300, EPS = 0.03125;

// ---------- chargement avec progression ----------
async function fetchBin(url, onp) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(url + ' : ' + r.status);
  const total = +r.headers.get('content-length') || 0;
  const rd = r.body.getReader(), parts = []; let got = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; onp(got, total); }
  const out = new Uint8Array(got); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; }
  return out.buffer;
}

// v37 (27/12/2026, anh LE) : hai khu, « truong » và « pho ». Vào khu nào tải khu đó, chạy gần tới khu kia (hoặc 📍 Đi tới, nhìn từ trên cao) mới tải tiếp.
// Khi chưa tải thành phố, map trường giữ rào, phông và dãy nhà cũ ở các đầu phố như v36 ; tải xong thì đổi sang phố thật.
const KHU = window.__khu === 'pho' ? 'pho' : 'truong';
const khu = { truong: false, pho: false, hen: {}, dau: KHU };
const prog = {};
let vaoRoi = false;   // đã dựng xong khu đầu tiên : từ đó tiến độ tải hiện ở dải nhỏ phía trên (baoTai)
const bangTai = document.createElement('div'); bangTai.id = 'napKhu'; bangTai.setAttribute('role', 'status'); bangTai.hidden = true;
bangTai.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);top:calc(104px + env(safe-area-inset-top));z-index:1300;pointer-events:none;background:#14384ae6;color:#fff;font:600 15px system-ui,sans-serif;padding:9px 16px;border-radius:12px;box-shadow:0 2px 10px #0005';
document.body.append(bangTai);
function baoTai(t) { bangTai.hidden = !t; if (t) bangTai.textContent = t; }
function showProg(tong) {
  const f = Math.min(1, Object.values(prog).reduce((a, b) => a + b, 0) / tong), pc = Math.round(f * 100);
  if (vaoRoi) { baoTai(`Đang tải ${tong === NANG_TRUONG ? 'trường' : 'thành phố'}… ${pc}%`); return; }
  $('prog').textContent = `Đang tải ${KHU === 'pho' ? 'thành phố' : 'trường'}… ${pc}%`;
  $('bar').style.width = (f * 100).toFixed(1) + '%';
}
const NANG_TRUONG = 30e6;   // tổng số byte của map, texture và ánh sáng trường
const doiHen = taiDoi();
let tpHen = null; const taiPho = () => tpHen ||= taiThanhPho((xong, tong) => { prog.pho = xong; showProg(tong + .001); }).catch(e => { tpHen = null; throw e; });
if (KHU === 'pho') taiPho();
const [meta, points] = await Promise.all([fetch(D + 'map.json').then(r => r.json()), fetch('points.json').then(r => r.json())]);
// planches de textures : chaque texture WAD est découpée dans sa planche ; ten : chỉ những texture này (không có : tất cả)
const bitmaps = {}, TEX_PHO = ['MILGROUND002', 'OPT_CUGROUNDA', 'PAVEMENT001', 'R14_KE'];   // TEX_PHO : thành phố, bờ hồ cũng dùng
async function taiAnh(ten) {
  const ds = Object.entries(meta.textures).filter(([n]) => !bitmaps[n] && (!ten || ten.includes(n))), tam = {};
  await Promise.all([...new Set(ds.map(([, e]) => e.file))].map(async f => { tam[f] = await createImageBitmap(new Blob([await fetchBin(D + f, g => { if (!ten) { prog[f] = g; showProg(NANG_TRUONG); } })])); }));
  await Promise.all(ds.map(async ([n, e]) => { bitmaps[n] = await createImageBitmap(tam[e.file], e.x, e.y, e.w, e.h); }));
  for (const b of Object.values(tam)) b.close?.();
}
// v14/map.txt đã nén (outils/thanh_pho/nhe.py) : các số cùng loại đứng cạnh nhau, ở đây xếp lại đúng từng byte như cũ
async function giaiMap() {
  const tien = g => { prog.map = g; showProg(NANG_TRUONG); };
  if (typeof DecompressionStream === 'undefined') {   // trình duyệt cũ : bản không nén
    const bin = atob(new TextDecoder().decode(await fetchBin(D + 'map.txt', tien))), u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return u.buffer;
  }
  const z = await fetchBin('nhe/map.gz', tien), v = new Uint8Array(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  const ra = new Uint8Array(v.length), n = meta.groups.reduce((a, g) => a + g.count, 0), lm = new Uint8Array(8 * n), so = new Uint32Array(lm.buffer);
  for (let k = 0; k < 8; k++) for (let i = 0, o = (24 + k) * n; i < n; i++) lm[i * 8 + k] = v[o + i];
  for (let i = 2; i < so.length; i++) so[i] += so[i - 2];
  let d = 0; for (const g of meta.groups) {
    const c = g.count, o = g.offset;
    ra.set(v.subarray(12 * d, 12 * (d + c)), o); ra.set(v.subarray(12 * n + 8 * d, 12 * n + 8 * (d + c)), o + 12 * c);
    ra.set(v.subarray(20 * n + 4 * d, 20 * n + 4 * (d + c)), o + 20 * c); ra.set(lm.subarray(8 * d, 8 * (d + c)), o + 24 * c); d += c;
  }
  ra.set(v.subarray(32 * n), 32 * n); return ra.buffer;
}
// cartes de lumière (une image JPEG par heure clé), téléchargées d'avance, décodées à la demande
let mapBuf = null, lmBufs = null, visBuf = null;
async function taiTruong() {
  const anhLm = meta.lightmap.keys.flatMap(k => [k.direct, k.indirect]);
  const [b, lm, vis] = await Promise.all([giaiMap(), Promise.all(anhLm.map(f => fetchBin(MOI && /lm_i00/.test(f) ? f : f.replace('tex/', '../v29/cong/'), g => { prog[f] = g; showProg(NANG_TRUONG); }))),
    fetch('../v29/cua/vis.bin').then(r => r.ok ? r.arrayBuffer() : null).catch(() => null), taiAnh()]);
  mapBuf = b; lmBufs = lm; await Promise.all([TCG.tai(), CVA.tai()]); visBuf = vis;
}
if (KHU === 'truong') await taiTruong(); else await Promise.all([taiPho(), taiAnh(TEX_PHO)]);
$('prog').textContent = 'Đang chuẩn bị hình ảnh…';

// ---------- rendu ----------
const canvas = $('cv');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
catch (e) { $('prog').textContent = 'Trình duyệt chưa bật đồ họa 3D (WebGL). Hãy dùng Chrome bản mới, bật « Sử dụng tăng tốc đồ họa », hoặc tắt hẳn trình duyệt rồi mở lại.'; throw e; }
const MOBILE = matchMedia('(pointer:coarse)').matches || /Android|iPhone|iPad/.test(navigator.userAgent);
renderer.setPixelRatio(MOBILE ? Math.min(devicePixelRatio, 2) : Math.min(devicePixelRatio, 2));
renderer.xr.enabled = true;
// anh LE (29/12/2026) : video YouTube nằm SAU khung hình 3D, cảnh khoét một lỗ trong suốt đúng chỗ màn hình (san_khau.js : V.lo), nên người, đèn, khói che được video như màn hình thật.
// Khung hình phải có độ trong suốt ; mọi chỗ khác vẫn đục. Ánh sáng cộng thêm (đèn, pháo hoa) không được làm đục cái lỗ : giữ nguyên độ đục đang có.
renderer.setClearAlpha(1);
{ const gl = renderer.getContext(), tach = gl.blendFuncSeparate.bind(gl), chung = gl.blendFunc.bind(gl);
  gl.blendFunc = (a, b) => (b === gl.ONE ? tach(a, b, gl.ZERO, gl.ONE) : chung(a, b)); gl.blendFuncSeparate = (a, b, c, d) => (b === gl.ONE && d === gl.ONE ? tach(a, b, gl.ZERO, gl.ONE) : tach(a, b, c, d)); }
renderer.setSize(innerWidth, innerHeight, false);   // taille réglée par le CSS (#cv), voir tailleJeu
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
renderer.shadowMap.enabled = false;   // v2 : ombres déjà calculées dans les cartes de lumière
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xa9cfee, 3000, 12000);
const GAN_CAM = 4;   // 10 cm : gần hơn nữa thì nhà ở xa thiếu độ sâu, mặt mỏng lấp lánh
const LOIN_CAM = 45000;   // v31 : góc xa nhất của hồ thật cách phố khoảng 550 m
const camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, GAN_CAM, LOIN_CAM);
camera.rotation.order = 'YXZ';
// le « rig » porte la caméra : en VR le casque bouge la caméra à l'intérieur du rig.
// WebXR travaille en mètres, la map en unités Hammer (≈ 2,54 cm) : le rig est donc agrandi ×39,37.
const rig = new THREE.Group(); rig.add(camera); scene.add(rig);
const camPos = new THREE.Vector3();
// khung game có thể nhỏ hơn màn hình (đang chat trên điện thoại : game ở trên, tin nhắn ở dưới) → lấy cỡ của canvas
function tailleJeu() {
  const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}
addEventListener('resize', tailleJeu);
addEventListener('taille-jeu', tailleJeu);
const H2T = (x, y, z) => new THREE.Vector3(x, z, -y);

// ciel (v31) : ảnh 360° gốc của anh LE, đã dựng thẳng (ảnh nghiêng gần 3°), giữ đủ 5376 điểm ảnh một vòng.
// Vòm chỉ có mây ; hàng cây, nhà bờ bên kia là « tấm rèm » đứng đúng mép nước thật (HO, bên dưới).
const skyMats = [];
const HO = await fetch('../v31/ho/ho.json').then(r => r.json());
const mauBo = new THREE.Color(1, 1, 1);
const HO_REM = [];                       // v37 : riêng tấm rèm (ẩn khi đã ra thành phố)
const HO_BO = [];                        // rèm bờ bên kia, đất hai bán đảo : cùng màu theo giờ với bầu trời
{
  const S = 10000, E0 = -3 * Math.PI / 180, NU = 128, NV = 48, pos = [], uv = [], idx = [];
  for (let j = 0; j <= NV + 1; j++) for (let i = 0; i <= NU; i++) {      // u = góc từ +Y (bắc) sang +X (đông), v = độ cao −3°…90°
    const a = i / NU * 2 * Math.PI, e = j ? E0 + (Math.PI / 2 - E0) * (j - 1) / NV : -Math.PI / 2;
    const p = H2T(Math.sin(a) * Math.cos(e) * S, Math.cos(a) * Math.cos(e) * S, Math.sin(e) * S);
    pos.push(p.x, p.y, p.z); uv.push(i / NU, j ? (j - 1) / NV : 0);
    if (j <= NV && i < NU) { const k = j * (NU + 1) + i; idx.push(k, k + 1, k + NU + 2, k, k + NU + 2, k + NU + 1); }
  }
  const geo = new THREE.BufferGeometry(); geo.setIndex(idx);
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const mauCho = new THREE.DataTexture(new Uint8Array([120, 165, 225, 255]), 1, 1); mauCho.needsUpdate = true;   // xanh nhạt trong lúc tải ảnh
  const m = patchPost(new THREE.MeshBasicMaterial({ map: mauCho, side: THREE.DoubleSide, depthWrite: false, fog: false, toneMapped: false }));
  skyMats.push(m);
  // v36 : vẽ sau mọi vật đục và nằm ở xa vô tận (z = w), nên phần trời bị nhà che không tốn công vẽ
  const uCat = { value: 0 };   // bóng trời dưới hồ : bỏ dải đất, hàng cây vẽ sẵn ở chân ảnh trời (đã có bờ thật)
  const cu = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { cu?.(sh, r); sh.vertexShader = sh.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\ngl_Position.z = gl_Position.w;');
    sh.uniforms.uCat = uCat; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uCat;').replace('#include <map_fragment>', THREE.ShaderChunk.map_fragment.replace('vMapUv', 'vec2(vMapUv.x, max(vMapUv.y, uCat))')); };
  m.customProgramCacheKey = () => 'troi_xa';
  const sky = new THREE.Mesh(geo, m); sky.frustumCulled = false; sky.renderOrder = 40; scene.add(sky); sky.onBeforeRender = (r, sc, cam) => { uCat.value = khu.pho && r.getRenderTarget() && !r.xr.isPresenting && cam !== camera ? .05 : 0; };
  addEventListener('frame', () => sky.position.copy(camPos));
}
// v32 : chọn bầu trời (Cài đặt), nhớ cho lần sau ; chỉ tải ảnh đang dùng, ảnh cũ được giải phóng khỏi bộ nhớ
const TROI = { trang: '../v33/troi/may_trang.jpg?2', nhieu: '../v33/troi/may_nhieu.jpg?2', goc: '../v31/ho/troi.jpg' };
let troiChon = 'trang', troiLan = 0;
try { const t = localStorage.getItem('lycee-troi'); if (TROI[t]) troiChon = t; } catch {}
function datTroi(t) {
  troiChon = TROI[t] ? t : 'trang'; const lan = ++troiLan;
  new THREE.TextureLoader().load(TROI[troiChon], tx => {
    if (lan !== troiLan) { tx.dispose(); return; }
    tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = THREE.RepeatWrapping; tx.generateMipmaps = false; tx.minFilter = THREE.LinearFilter;
    const cu = skyMats[0].map; skyMats[0].map = tx; cu.dispose(); skyMats[0].userData.xong = troiChon;
  });
}
datTroi(troiChon);

// lumières
const hemi = new THREE.HemisphereLight(0xdcecff, 0x8a7a66, 1.2); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff2dc, 2.5);
sun.castShadow = false;
sun.shadow.mapSize.set(MOBILE ? 1024 : 2048, MOBILE ? 1024 : 2048);   // v13 : 2048 suffit pour le sân (quelques mètres)
{ const r = MOBILE ? 900 : 1800; Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 10, far: 8000 }); }
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 1.5;
scene.add(sun, sun.target);

// position du soleil selon l'heure (lycée à ~21° N ; on suppose +Y de la map = nord)
const LAT = 20.941625 * Math.PI / 180, LON = 106.336191, NORTH_YAW = (meta.north || 0) * Math.PI / 180;
const sunDir = [0, 0, 1];
let hour = 10;
function sunAt(h) {
  const n = meta.lightmap.doy;   // date du précalcul (équinoxe de printemps)
  const dec = 23.44 * Math.PI / 180 * Math.sin(2 * Math.PI * (284 + n) / 365);
  // heure solaire : fuseau UTC+7 (105° E), longitude du lycée et équation du temps
  const B = 2 * Math.PI * (n - 81) / 364, eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
  const H = (h + (4 * (LON - 105) + eot) / 60 - 12) * 15 * Math.PI / 180;
  const el = Math.asin(Math.sin(LAT) * Math.sin(dec) + Math.cos(LAT) * Math.cos(dec) * Math.cos(H));
  const az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(LAT) - Math.tan(dec) * Math.cos(LAT)); // depuis le sud, + vers l'ouest
  let e = -Math.sin(az) * Math.cos(el), no = -Math.cos(az) * Math.cos(el);
  const c = Math.cos(NORTH_YAW), s = Math.sin(NORTH_YAW);
  return [e * c - no * s, e * s + no * c, Math.sin(el), el];
}
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const TRANG = new THREE.Color(0xffffff), cNoon = new THREE.Color(0xfff4e6), cLow = new THREE.Color(0xffa060), cNight = new THREE.Color(0x203050);
function setHour(h) {
  if (FIXED_H !== null) h = FIXED_H;
  hour = h;
  const [x, y, z, el] = sunAt(h); sunDir[0] = x; sunDir[1] = y; sunDir[2] = z;
  const deg = el * 180 / Math.PI, day = smooth(-4, 8, deg), high = smooth(2, 35, deg);
  sun.intensity = 3.0 * day;
  sun.color.copy(cLow).lerp(cNoon, high);
  hemi.intensity = 0.55 + 0.85 * smooth(-8, 20, deg);
  hemi.color.set(0x34466e).lerp(new THREE.Color(0xdcecff), smooth(-8, 15, deg));
  const tint = cNight.clone().lerp(new THREE.Color(0xffb27a), smooth(-8, 2, deg)).lerp(new THREE.Color(0xffffff), smooth(2, 25, deg));
  // trời xanh : nắng sớm chỉ nhuốm nhẹ (nhuốm hết thì xanh ngả xám) ; ảnh gốc giữ màu như v31
  for (const m of skyMats) m.color.copy(tint).lerp(TRANG, troiChon === 'goc' ? 0 : 0.75 * day);
  mauBo.copy(tint); scene.fog.color.set(0x9db8d6).multiply(tint);
  renderer.toneMappingExposure = FX.bright;
  setLightmapHour(h); if (TOI.dem) mauDem();
}
// khu trường không có đèn đường : giữ sáng như đêm trăng ; ngoài phố tối hơn (DEM_PHO) để đèn đường nổi lên
const DEM_PHO = .28;
function mauDem() { mauBo.setRGB(.3, .33, .48); LM.kD.value = FX.direct * .16; LM.kI.value = FX.indirect * .62; scene.fog.color.setRGB(.012, .016, .034); for (const m of skyMats) m.color.setRGB(.075, .085, .15); }
// v30 : trời hoàng hôn khi sân khấu có chương trình. k = 0 (sáng như cũ) → 1 (mặt trời sắp lặn)
const TOI = { k: 0, show: 0, dem: false, vom: null, lan: H2T(-0.985, 0.12, 0.085).normalize() };
// TOI.dem : người chơi chọn « Buổi tối » trong Cài đặt (đêm hẳn, đèn đường ngoài phố sáng) ; k của sân khấu chỉ là hoàng hôn
function troiToi(k) {
  TOI.show = k; if (TOI.dem) k = 1; TOI.k = k;
  if (!TOI.vom) {
    TOI.vom = new THREE.Mesh(new THREE.SphereGeometry(30000, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, fog: false, uniforms: { uK: { value: 0 }, uD: { value: 0 }, uL: { value: TOI.lan } },
      vertexShader: 'varying vec3 vD; void main() { vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float uK, uD; uniform vec3 uL; varying vec3 vD; void main() { vec3 d = normalize(vD); float h = clamp(d.y, 0.0, 1.0), g = max(0.0, dot(normalize(d.xz), normalize(uL.xz))) , s = max(0.0, dot(d, uL));
        vec3 c = mix(vec3(.36, .22, .34), vec3(.045, .06, .17), pow(h, .5)); c = mix(c, vec3(.95, .38, .13), exp(-h * 6.0) * (.12 + .88 * pow(g, 3.0)) * .85); c += vec3(1.0, .5, .18) * (pow(s, 60.0) * .5 + pow(s, 9.0) * .16);
        c = mix(c, mix(vec3(.085, .08, .105), vec3(.012, .018, .05), pow(h, .4)), uD); gl_FragColor = vec4(c, uK * mix(.74, .93, uD)); }` }));
    TOI.vom.renderOrder = -0.5; TOI.vom.frustumCulled = false; TOI.vom.onBeforeRender = (r, sc, cam) => { TOI.vom.position.setFromMatrixPosition(cam.matrixWorld); TOI.vom.updateMatrixWorld(); }; scene.add(TOI.vom);
  }
  TOI.vom.visible = k > 0.001; TOI.vom.material.uniforms.uK.value = k; TOI.vom.material.uniforms.uD.value = TOI.dem ? 1 : 0; TOI.vom.position.copy(camPos);
  DEN.uSk.value = k; DEN.uSkT.value.setRGB(1 - 0.38 * k, 1 - 0.42 * k, 1 - 0.12 * k);
  LM.kD.value = FX.direct * (1 - k) * (1 - k); LM.kI.value = FX.indirect * (1 - 0.66 * k);
  if (k <= 0) { setHour(hour); return; }
  const [x, y, z] = sunAt(hour), l = TOI.lan, d = k > 0.5 ? [l.x, -l.z, l.y] : [x, y, z];
  sunDir[0] = d[0]; sunDir[1] = d[1]; sunDir[2] = d[2];
  for (const m of skyMats) m.color.setRGB(1, 1, 1).lerp(new THREE.Color(0.34, 0.26, 0.36), k);
  mauBo.setRGB(1, 1, 1).lerp(new THREE.Color(0.34, 0.26, 0.36), k); scene.fog.color.set(0x9db8d6).lerp(new THREE.Color(0x3b2f4a), k);
  if (TOI.dem) mauDem();
}
// disque du soleil visible dans le ciel (masqué par les bâtiments)
const sunDisc = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  // halo discret : un grand halo additif rendait le ciel éblouissant quand le soleil sortait de derrière un bâtiment
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.16, 'rgba(255,250,235,.95)'); gr.addColorStop(0.24, 'rgba(255,230,180,.22)');
  gr.addColorStop(0.5, 'rgba(255,210,150,.05)'); gr.addColorStop(1, 'rgba(255,200,140,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false, transparent: true }));
  sp.scale.set(1500, 1500, 1); sp.renderOrder = 1; scene.add(sp); return sp;
})();
addEventListener('frame', () => {
  // un sprite garde sa taille en unités de vue : caméra dans un rig agrandi (VR, đá cầu) → on le réduit d'autant
  sunDisc.scale.setScalar(1500 / rig.scale.x);
  sunDisc.position.copy(camPos).add(H2T(sunDir[0], sunDir[1], sunDir[2]).normalize().multiplyScalar(9000));
  sunDisc.visible = sunDir[2] > -0.03 && !TOI.dem;
  if (TOI.k > 0.5) sunDisc.material.color.setRGB(1, 0.42, 0.12); else sunDisc.material.color.copy(sun.color);
});
addEventListener('frame', () => {
  // l'ombre suit le joueur
  const c = camPos;
  sun.target.position.set(c.x, c.y - 100, c.z);
  sun.position.copy(sun.target.position).add(H2T(sunDir[0], sunDir[1], Math.max(0.05, sunDir[2])).multiplyScalar(4000));
});

// textures (découpées dans les planches)
const texCache = {}, maxAniso = renderer.capabilities.getMaxAnisotropy();
// v13 : une texture séparée seulement pour les rares surfaces spéciales (additives, semi-transparentes) ;
// toutes les autres vont dans des « tableaux de textures » (une par taille), pour dessiner beaucoup de faces d'un coup
function texSeule(name) {
  if (texCache[name]) return texCache[name];
  const tx = new THREE.Texture(bitmaps[name]);
  tx.flipY = false; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.colorSpace = THREE.SRGBColorSpace;
  tx.anisotropy = Math.min(8, maxAniso); tx.needsUpdate = true;
  return texCache[name] = tx;
}
const p2 = v => 1 << Math.min(10, Math.max(2, Math.round(Math.log2(v))));
const TABLEAUX = new Map();   // « w×h » -> { w, h, noms: [], tex }
const placeTex = {};          // nom -> { tab, couche }
function dungTab() {   // khi trường đã tải
for (const name in bitmaps) {
  const bm = bitmaps[name], w = p2(bm.width), h = p2(bm.height), k = w + 'x' + h;
  let t = TABLEAUX.get(k); if (!t) TABLEAUX.set(k, t = { w, h, noms: [] });
  placeTex[name] = { tab: t, couche: t.noms.length }; t.noms.push(name);
}
{
  const oc = new OffscreenCanvas(4, 4), cx = oc.getContext('2d', { willReadFrequently: true });
  for (const t of TABLEAUX.values()) {
    const data = new Uint8Array(t.w * t.h * 4 * t.noms.length);
    oc.width = t.w; oc.height = t.h; cx.imageSmoothingQuality = 'high';
    t.noms.forEach((name, i) => {
      cx.clearRect(0, 0, t.w, t.h); cx.drawImage(bitmaps[name], 0, 0, t.w, t.h);
      data.set(cx.getImageData(0, 0, t.w, t.h).data, i * t.w * t.h * 4);
    });
    const tx = new THREE.DataArrayTexture(data, t.w, t.h, t.noms.length);
    tx.format = THREE.RGBAFormat; tx.type = THREE.UnsignedByteType; tx.colorSpace = THREE.SRGBColorSpace;
    tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.magFilter = THREE.LinearFilter; tx.minFilter = THREE.LinearMipmapLinearFilter;
    tx.generateMipmaps = true; tx.anisotropy = Math.min(8, maxAniso); tx.needsUpdate = true;
    tx.onUpdate = () => { tx.image.data = null; };   // envoyé à la carte graphique : on libère la copie en mémoire
    t.tex = tx;
    renderer.initTexture(tx);   // envoi tout de suite (sinon la copie reste en mémoire jusqu'au premier dessin)
  }
}
}
if (KHU === 'truong') dungTab();

// ---------- lumière précalculée ----------
// Pour chaque heure clé : une carte de lumière directe (soleil, niveaux de gris) et une indirecte (ciel + rebonds, couleur).
// On mélange les deux heures qui encadrent l'heure choisie ; directe et indirecte se règlent séparément (panneau Réglages).
// Faces de la map : lecture par pixel ; modèles .mdl : une valeur par sommet (lue dans le vertex shader).
const LM = { dA: { value: null }, dB: { value: null }, iA: { value: null }, iB: { value: null }, lmT: { value: 0 },
  sunC: { value: new THREE.Color(0, 0, 0) }, kD: { value: 1 }, kI: { value: 1 }, lmK: { value: 1 } };
// v4 : une seule heure précalculée (7 h) -> l'heure est fixe
const FIXED_H = meta.lightmap.keys.length === 1 ? meta.lightmap.keys[0].h : null;
const lmKeys = FIXED_H === null ? meta.lightmap.keys : [meta.lightmap.keys[0], { ...meta.lightmap.keys[0], h: FIXED_H + 1 }], lmTex = new Map();
function lmTexture(i) {
  if (lmTex.has(i)) return lmTex.get(i);
  const mk = (buf, direct) => createImageBitmap(new Blob([buf], { type: 'image/jpeg' })).then(bm => {
    const t = new THREE.Texture(bm); t.flipY = false;
    if (direct) { t.format = THREE.RedFormat; t.colorSpace = THREE.NoColorSpace; } else t.colorSpace = THREE.SRGBColorSpace;
    t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; return t;
  });
  const ri = Math.min(i, meta.lightmap.keys.length - 1);
  const p = Promise.all([mk(lmBufs[2 * ri], true), mk(lmBufs[2 * ri + 1], false)]);
  lmTex.set(i, p); return p;
}
let lmWant = 0;
function setLightmapHour(h) {
  if (!lmBufs) return;   // v37 : chưa tải trường
  let i = 0;
  while (i < lmKeys.length - 2 && h > lmKeys[i + 1].h) i++;
  const t = Math.min(1, Math.max(0, (h - lmKeys[i].h) / (lmKeys[i + 1].h - lmKeys[i].h)));
  // avant l'aube et après le crépuscule : on assombrit la dernière carte
  const night = h < lmKeys[0].h ? 0.35 + 0.65 * smooth(4.5, lmKeys[0].h, h) : h > lmKeys.at(-1).h ? 0.25 + 0.75 * (1 - smooth(lmKeys.at(-1).h, 20, h)) : 1;
  const want = ++lmWant;
  Promise.all([lmTexture(i), lmTexture(i + 1)]).then(([a, b]) => {
    if (want !== lmWant) return;
    LM.dA.value = a[0]; LM.iA.value = a[1]; LM.dB.value = b[0]; LM.iB.value = b[1]; LM.lmT.value = t; LM.lmK.value = night;
    const ca = lmKeys[i].sunColor, cb_ = lmKeys[i + 1].sunColor;
    LM.sunC.value.setRGB(ca[0] + (cb_[0] - ca[0]) * t, ca[1] + (cb_[1] - ca[1]) * t, ca[2] + (cb_[2] - ca[2]) * t);
    // libérer les cartes éloignées (mémoire du téléphone)
    for (const [k, p] of lmTex) if (Math.abs(k - i) > 2) { p.then(x => x.forEach(tx => tx.dispose())); lmTex.delete(k); }
  });
}
function lmMaterial(map, perVertex, tabTex, LMP = null) {   // LMP (v28) : lightmap riêng của một vật (trụ cổng)
  const m = new THREE.MeshBasicMaterial({ map });
  m.defines = {};
  if (perVertex) m.defines.LMVERT = '';
  if (tabTex) m.defines.TABTEX = '';
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, LM, DEN, LMP);
    if (tabTex) {
      sh.uniforms.tTab = { value: tabTex };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float couche; varying vec3 vTab;')
        .replace('#include <uv_vertex>', '#include <uv_vertex>\nvTab = vec3(uv, couche);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform highp sampler2DArray tTab; varying vec3 vTab;')
        .replace('#include <map_fragment>', 'diffuseColor *= texture(tTab, vTab);');
    }
    const dec = 'varying vec3 vWp;\n' + 'uniform sampler2D dA, dB, iA, iB; uniform float lmT, kD, kI, lmK; uniform vec3 sunC; varying vec2 vLmUv;\n#ifdef LMVERT\nvarying vec3 vLm;\n#endif\n'
      + 'vec3 lmLight(vec2 uv) { float d = mix(texture2D(dA, uv).r, texture2D(dB, uv).r, lmT); vec3 ind = mix(texture2D(iA, uv).rgb, texture2D(iB, uv).rgb, lmT);\n'
      + '  return (d * d * sunC * kD + ind * 2.0 * kI) * lmK; }\n';
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 lmuv;\n' + dec)
      .replace('#include <fog_vertex>', '#include <fog_vertex>\nvLmUv = lmuv;\n#ifdef USE_INSTANCING\nvWp = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;\n#else\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;\n#endif\n#ifdef LMVERT\nvLm = lmLight(lmuv);\n#endif');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + dec + DEN_GLSL)
      .replace('reflectedLight.indirectDiffuse *= diffuseColor.rgb;',
        '#ifdef LMVERT\nvec3 lmc = vLm;\n#else\nvec3 lmc = lmLight(vLmUv);\n#endif\nif (uSk > 0.0) { lmc *= uSkT; if (distance(vWp, vec3(-380.0, 100.0, -760.0)) < 1100.0) { vec3 nW = normalize(cross(dFdx(vWp), dFdy(vWp))); lmc += denSK(vWp, dot(nW, cameraPosition - vWp) < 0.0 ? -nW : nW); } }\nreflectedLight.indirectDiffuse *= diffuseColor.rgb * lmc;');
    postPatch(sh);
  };
  return m;
}

// ---------- eau du lac : vagues animées + reflet (miroir plan recalculé à chaque image) ----------
const WATER = { t: { value: 0 } };
let numImage = 0; addEventListener('frame', () => { numImage++; });
addEventListener('frame', () => { WATER.t.value = performance.now() / 1000; });
function makeWater(geo, main) {
  geo.computeBoundingBox();
  const h = geo.boundingBox.max.y;                                   // niveau de l'eau (repère Three.js, y en haut)
  const q = MOBILE ? 0.35 : 0.5;
  const rt = main ? main.userData.rt : new THREE.WebGLRenderTarget(256, 256, { type: THREE.HalfFloatType });
  const vcam = new THREE.PerspectiveCamera(), texM = main ? main.userData.texM : new THREE.Matrix4();
  const mat = new THREE.ShaderMaterial({
    uniforms: { tRefl: { value: rt.texture }, texM: { value: texM }, uT: WATER.t,
      uSun: { value: new THREE.Vector3(0, 1, 0) }, uSunC: { value: new THREE.Color(1, 1, 1) },
      uDeep: { value: new THREE.Color(0x24453f) }, uSky: { value: new THREE.Color(0x9db8d6) }, uFogC: { value: scene.fog.color }, uFogN: { value: scene.fog.near }, uFogF: { value: scene.fog.far }, uR: { value: 1 }, ...POST },
    vertexShader: `uniform mat4 texM; varying vec4 vR; varying vec3 vW;
      void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vR = texM * vec4(position, 1.0);
        gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `#include <common>
      uniform sampler2D tRefl; uniform float uT, uCon, uSat, uFogN, uFogF, uR; uniform vec3 uSun, uSunC, uDeep, uSky, uFogC; varying vec4 vR; varying vec3 vW;
      float hgt(vec2 p) {
        float a = 0.0, f = .008, amp = .5, t = uT;
        for (int i = 0; i < 6; i++) {
          float an = float(i) * 2.399; vec2 d = vec2(cos(an), sin(an));
          a += sin(dot(p, d) * f + t * (0.8 + float(i) * .45)) * amp;
          f *= 1.65; amp *= .62;
        }
        return a; }
      void main() {
        vec2 p = vW.xz; float e = 3.0;
        float dx = hgt(p + vec2(e, 0.0)) - hgt(p - vec2(e, 0.0)), dz = hgt(p + vec2(0.0, e)) - hgt(p - vec2(0.0, e));
        float dist = length(cameraPosition - vW), k = 1.3 * mix(1.0, .25, smoothstep(500.0, 5000.0, dist));
        vec3 n = normalize(vec3(-dx * k, 1.0, -dz * k));
        vec3 v = normalize(cameraPosition - vW);
        float fr = 0.06 + 0.94 * pow(1.0 - max(dot(n, v), 0.0), 4.0);
        vec4 uv = vR; uv.xy += n.xz * 0.05 * uv.w;
        vec3 refl = uR > 0.5 ? texture2DProj(tRefl, uv).rgb : uSky * vec3(0.92, 0.97, 1.02);
        vec3 col = mix(uDeep * (0.55 + 0.45 * uSky), refl, fr);
        float sp = pow(max(dot(reflect(-v, n), uSun), 0.0), 220.0);
        col += uSunC * sp * 4.0 * smoothstep(0.0, 0.08, uSun.y);
        col = mix(col, uFogC, smoothstep(uFogN, uFogF, dist));
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        { vec3 c = (gl_FragColor.rgb - 0.5) * uCon + 0.5; float l = dot(c, vec3(.2126, .7152, .0722)); gl_FragColor.rgb = clamp(mix(vec3(l), c, uSat), 0.0, 1.0); }
      }`
  });
  mat.toneMapped = true;
  const mesh = new THREE.Mesh(geo, mat); mesh.userData = { rt, texM };
  // v13 : le reflet est calculé une fois par image (et par œil), par la première nappe d'eau visible ;
  // s'il n'y a aucune eau devant la caméra, pas de reflet du tout
  if (main) {
    mesh.onBeforeRender = (r, sc, cam) => {
      main.userData.reflet(r, sc, cam);
      mat.uniforms.uSun.value.copy(main.material.uniforms.uSun.value); mat.uniforms.uSunC.value.copy(main.material.uniforms.uSunC.value); mat.uniforms.uSky.value.copy(main.material.uniforms.uSky.value);
      mat.uniforms.uR.value = main.material.uniforms.uR.value;
    };
    return mesh;
  }
  const N = new THREE.Vector3(0, 1, 0), P0 = new THREE.Vector3(), cp = new THREE.Vector3(), rot = new THREE.Matrix4();
  const look = new THREE.Vector3(), tgt = new THREE.Vector3(), plane = new THREE.Plane(), clip = new THREE.Vector4(), qv = new THREE.Vector4();
  const sz = new THREE.Vector2();
  let busy = false, fait = -1; const faitPos = new THREE.Vector3();
  const reflet = (r, sc, cam) => {
    if (busy) return;
    cp.setFromMatrixPosition(cam.matrixWorld); P0.set(cp.x, h, cp.z);
    if (fait === numImage && faitPos.equals(cp)) return;   // déjà fait pour cette image et cet œil
    fait = numImage; faitPos.copy(cp);
    if (hoKhuat(cp)) return;   // v36 : mặt hồ bị nhà che hết, khỏi vẽ lại cảnh cho bóng phản chiếu
    mat.uniforms.uR.value = PERF.refl === 'tat' ? 0 : 1;
    if (TC?.on) mat.uniforms.uR.value = 0;   // v37 : nhìn từ trên cao thì không cần bóng phản chiếu
    if (cp.y <= h || PERF.refl === 'tat' || TC?.on) return;
    // caméra miroir sous le plan de l'eau
    const view = P0.clone().sub(cp).reflect(N).negate().add(P0);
    rot.extractRotation(cam.matrixWorld);
    look.set(0, 0, -1).applyMatrix4(rot).add(cp);
    tgt.subVectors(P0, look).reflect(N).negate().add(P0);
    vcam.position.copy(view); vcam.up.set(0, 1, 0).applyMatrix4(rot).reflect(N); vcam.lookAt(tgt);
    vcam.updateMatrixWorld(); vcam.projectionMatrix.copy(cam.projectionMatrix);
    // caméra dans un rig agrandi (VR, đá cầu) : ses plans de coupe sont en mètres, le reflet travaille en unités de la map
    const ech = cam.matrixWorld.getMaxScaleOnAxis(); vcam.far = cam.far * ech;
    if (Math.abs(ech - 1) > 1e-3) vcam.projectionMatrix.elements[14] *= ech;
    texM.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(vcam.projectionMatrix).multiply(vcam.matrixWorldInverse).multiply(mesh.matrixWorld);
    // plan de coupe oblique : rien sous l'eau dans le reflet
    plane.setFromNormalAndCoplanarPoint(N, P0).applyMatrix4(vcam.matrixWorldInverse);
    clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
    const pm = vcam.projectionMatrix.elements;
    qv.set((Math.sign(clip.x) + pm[8]) / pm[0], (Math.sign(clip.y) + pm[9]) / pm[5], -1, (1 + pm[10]) / pm[14]);
    clip.multiplyScalar(2 / clip.dot(qv));
    pm[2] = clip.x; pm[6] = clip.y; pm[10] = clip.z + 1 - 0.003; pm[14] = clip.w;
    r.getDrawingBufferSize(sz);
    const w = Math.round(sz.x * q), hh = Math.round(sz.y * q);
    const qq = PERF.refl === 'nhe' ? 0.5 : 1;
    const w2 = Math.max(64, Math.round(w * qq)), h2 = Math.max(64, Math.round(hh * qq));
    if (rt.width !== w2 || rt.height !== h2) rt.setSize(w2, h2);
    // soleil et couleur du ciel du moment
    mat.uniforms.uSun.value.copy(H2T(sunDir[0], sunDir[1], sunDir[2])).normalize();
    mat.uniforms.uSunC.value.copy(sun.color).multiplyScalar(Math.min(1, sun.intensity / 3));
    mat.uniforms.uSky.value.copy(scene.fog.color);
    busy = true;
    // dans le reflet : pas d'eau (sinon l'eau lit l'image qu'elle est en train d'écrire), pas de petits objets ni d'herbe,
    // et en mode « nhẹ » seulement les murs et les arbres proches
    const caches = [];
    if (TPh.nhom.visible) { TPh.nhom.visible = false; caches.push(TPh.nhom); }   // v37
    for (const e of [...EAUX, ...DO_HO.luoi]) if (e.visible) { e.visible = false; caches.push(e); }
    const dRefl = PERF.refl === 'nhe' ? 5000 : 9000;
    for (const ch of CHUNKS) if (ch.mesh.visible && (ch.kind === 'herbe' || ch.kind === 'objet' || (ch.kind === 'arbre' && ch.c.distanceTo(cp) - ch.r > dRefl))) { ch.mesh.visible = false; caches.push(ch.mesh); }
    const prevT = r.getRenderTarget(), xr = r.xr.enabled, sm = r.shadowMap.autoUpdate;
    r.xr.enabled = false; r.shadowMap.autoUpdate = false;
    r.setRenderTarget(rt); r.state.buffers.depth.setMask(true); if (r.autoClear === false) r.clear();
    r.render(sc, vcam);
    r.xr.enabled = xr; r.shadowMap.autoUpdate = sm; r.setRenderTarget(prevT);
    if (cam.viewport) r.state.viewport(cam.viewport);   // WebXR : le rendu imbriqué a remis la fenêtre entière, on rétablit celle de l'œil
    for (const o of caches) o.visible = true; busy = false;
  };
  mesh.userData.reflet = reflet;
  mesh.onBeforeRender = reflet;
  return mesh;
}

// géométrie (v13) : chaque texture est découpée en morceaux par case de la carte, pour que l'on ne dessine
// que les morceaux devant la caméra (frustum), assez proches (tầm nhìn) et — si la table de visibilité
// précalculée existe — pas cachés derrière les murs (comme le « vis » de CS 1.6).
const world = new THREE.Group(); scene.add(world);
const CHUNKS = [];                       // { mesh, kind, c, r, dmax, id }
const HERBE = /grass|fern|flower|fleur|buisson|bush|bac_balcon|bougain|vegetal_b8|pot_fleuri|pecher_tet/i;
const ARBRE = /cay_bang|bang_lang|pi_tree|caybang|palmier|vegetal_hb6|cycas/i;
const geoEau = g => {
  const n = g.count, o = g.offset, geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(mapBuf, o, n * 3), 3));
  geo.computeBoundingSphere(); return geo;
};
const EAUX = [];
// v36 : hỏi card đồ họa xem còn điểm nào của mặt hồ lọt vào khung hình không (occlusion query, có kết quả sau 1-2 khung hình).
// Đứng trong sân thì nhà che hết mặt hồ, mà vẽ bóng phản chiếu tốn thêm khoảng 1/3 thời gian mỗi khung hình trên Iris Xe.
const DO_HO = { luoi: [], khuat: 0, anh: -9, pos: new THREE.Vector3(), bo: 0 };
function hoKhuat(cp) {
  if (numImage - DO_HO.anh > 2 || DO_HO.pos.distanceTo(cp) > 80) DO_HO.khuat = 0;   // vừa quay lại phía hồ, hoặc nhảy sang chỗ khác : chưa biết, cứ vẽ
  DO_HO.pos.copy(cp); DO_HO.anh = numImage;
  const c = DO_HO.khuat > 3; if (c) DO_HO.bo++; return c;
}
function doHo(eau) {   // bản sao vô hình của mặt nước, vẽ sau cùng trong các vật đục, chỉ để đếm điểm nhìn thấy
  const gl = renderer.getContext(); if (!gl.createQuery) return;
  const m = new THREE.Mesh(eau.geometry, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
  m.renderOrder = 50; m.name = 'do_ho'; world.add(m); DO_HO.luoi.push(m);
  let q = null, cho = false, mo = false; m.userData.thay = true;
  m.onBeforeRender = r => {
    if (cho && gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) {
      cho = false; m.userData.thay = !!gl.getQueryParameter(q, gl.QUERY_RESULT);
      DO_HO.khuat = DO_HO.luoi.some(x => x.userData.thay) ? 0 : DO_HO.khuat + 1;
    }
    if (cho || (r.getRenderTarget() && !r.xr.isPresenting)) return;
    q ??= gl.createQuery(); gl.beginQuery(gl.ANY_SAMPLES_PASSED, q); mo = true;
  };
  m.onAfterRender = () => { if (mo) { gl.endQuery(gl.ANY_SAMPLES_PASSED); mo = false; cho = true; } };
}
// v14 : bản nhiều mặt / ít mặt. Chaque sommet connaît le centre de son modèle ; dans le shader, un sommet de la
// version « pres » est écrasé sur ce centre quand le modèle est à plus de LOD_R de la caméra, et l'inverse pour « loin »
// (triangles aplatis = rien à dessiner). Les morceaux « pres » entiers sont cachés quand ils sont tous loin.
const LODC = meta.lodc || [];
const LOD_R = 20 * 39.37;
const U_LOD = { uLodCam: { value: camPos }, uLodR: { value: LOD_R } }; window.__lod = U_LOD;
function matLod(mat, lod) {
  const avant = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    avant(sh, r);
    Object.assign(sh.uniforms, U_LOD);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 centre; uniform vec3 uLodCam; uniform float uLodR;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n{ float dl = distance(centre, uLodCam); if (' +
        (lod === 'pres' ? 'dl >= uLodR' : 'dl < uLodR') + ') transformed = centre; }');
  };
}
// v28 : hai trụ cổng cũ (khối trơn của map CS), hộp [mins, maxs] và hộp va chạm của trụ mới
const TRU_CU = [{ lo: [1080, 568, 16], hi: [1104, 616, 112], moi: [1080, 564, 16, 1105, 616, 146] },
  { lo: [1084, 808, 16], hi: [1100, 832, 112], moi: [1080, 808, 16, 1106, 836.5, 142] }];
function laTruCu(pos, i) {
  return TRU_CU.some(({ lo, hi }) => { for (let j = i; j < i + 9; j += 3) { const p = [pos[j], -pos[j + 2], pos[j + 1]]; for (let k = 0; k < 3; k++) if (p[k] < lo[k] - .1 || p[k] > hi[k] + .1) return false; } return true; });
}
// v29 : tường có đục lỗ cửa (outils/cua_ban_do.py) : giấu những mặt cũ vẽ sẵn cửa, thay bằng cua/phong.glb (cua_lop.js)
const CUA = await fetch('../v29/cua/cua_lop.json').then(r => r.json());
suaTang2(CUA);
const CUA_VE = new Set(['TUONGLOPX3C', 'TUONGLOPX4C']), CUA_TEX = new Set(['CUASOSAU', 'CUASOTRANG2', 'CUASOLOP6O_02', 'CUASOLOP6O_03', 'CUALOP01']);
const CUA_GIU = CUA.giu, CUA_TRONG = CUA.trong.map(h => [h.slice(0, 3), h.slice(3)]);
function trongHop(pos, i, ds) {   // tam giác thứ i/9 nằm trọn trong một hộp [mins, maxs] ?
  return ds.some(([lo, hi]) => { for (let j = i; j < i + 9; j += 3) { const p = [pos[j], -pos[j + 2], pos[j + 1]]; for (let k = 0; k < 3; k++) if (p[k] < lo[k] - .15 || p[k] > hi[k] + .15) return false; } return true; });
}
const laCuaCu = (tex, pos, i) => CUA_VE.has(tex) || (CUA_TEX.has(tex) && !trongHop(pos, i, CUA_GIU)) || trongHop(pos, i, CUA_TRONG);
// lots : même tableau de textures, même sorte (mur / arbre / objet / herbe), même transparence, même case de la carte
const LOTS = new Map();
function ajouterChunk(geo, mat, kind, nom, cle) {
  geo.computeBoundingSphere();
  const mesh = new THREE.Mesh(geo, mat); mesh.name = nom; mesh.matrixAutoUpdate = false;
  const bs = geo.boundingSphere;
  // les petits objets disparaissent plus tôt que les grands
  const dmax = kind === 'objet' ? Math.min(5000, Math.max(1500, bs.radius * 20)) : kind === 'herbe' ? 2500 : 1e9;
  CHUNKS.push({ mesh, kind, c: bs.center, r: bs.radius, dmax, cle, bit: -1 });
  world.add(mesh);
}
// v31 : bờ hồ ở xa. « Rèm » = ảnh hàng cây, nhà bên kia hồ (cắt từ ảnh 360° gốc), chân đặt đúng mép nước thật, nên từ
// chỗ nào, độ cao nào nhìn sang thì chân cây cũng trùng mặt nước, và soi bóng đúng xuống hồ. Đất hai bán đảo : kè đá + cỏ.
const REM_CHAN = [];   // hai tấm rèm chắn ngang đường Thanh Niên : chỉ hiện khi chưa tải thành phố
function boHo(wy) {
  const rem = chan => {
  const pos = [], uv = [], idx = [], mau = [];
  for (const b of HO.bo) if (b.every(([x]) => x <= 3000) === chan) b.forEach(([x, y, u, h, mo = 1], i) => {   // mo : mép ảnh mờ dần ; v37 : bỏ hai tấm chắn ngang đường Thanh Niên (bắc y 7970, nam y -7010), đã có phố thật
    mau.push(1, 1, 1, mo, 1, 1, 1, mo);
    const k = pos.length / 3, a = H2T(x, y, wy);
    pos.push(a.x, a.y, a.z, a.x, a.y + h, a.z); uv.push(u, 0, u, 1);
    if (i) idx.push(k - 2, k, k + 1, k - 2, k + 1, k - 1);
  });
  const geo = new THREE.BufferGeometry(); geo.setIndex(idx);
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(mau, 4));
  if (!idx.length) return;
  const tx = new THREE.TextureLoader().load('../v31/ho/bo_kia.webp'); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = Math.min(8, maxAniso);
  const m = patchPost(new THREE.MeshBasicMaterial({ map: tx, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false }));
  const rem = new THREE.Mesh(geo, m); rem.name = 'bo_kia'; rem.renderOrder = -0.4; rem.frustumCulled = false; world.add(rem); HO_BO.push(m); (chan ? REM_CHAN : HO_REM).push(rem);
  };
  rem(false); if (!khu.pho && KHU === 'truong') rem(true);
  const Z = 22;   // v37 : ngang mặt đất thành phố
  for (const q of HO.dat) {
    const v = q.map(p => new THREE.Vector2(p[0], p[1])), P = [], U = [], K = [], KU = [];
    for (const t of THREE.ShapeUtils.triangulateShape(v, [])) for (const i of t) { const a = H2T(v[i].x, v[i].y, Z); P.push(a.x, a.y, a.z); U.push(v[i].x / 128, v[i].y / 128); }
    let l = 0;
    v.forEach((a, i) => {
      const b = v[(i + 1) % v.length], L = a.distanceTo(b), h = (Z - wy + 40) / 64;
      for (const [p, t, z] of [[a, 0, 0], [b, 1, 0], [b, 1, 1], [a, 0, 0], [b, 1, 1], [a, 0, 1]]) { const c = H2T(p.x, p.y, z ? Z : wy - 40); K.push(c.x, c.y, c.z); KU.push((l + t * L) / 128, z ? 0 : h); }
      l += L;
    });
    for (const [pp, uu, ten, c] of [[P, U, 'MILGROUND002', 0.75], [K, KU, 'R14_KE', 0.85]]) {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uu, 2));
      const mt = patchPost(new THREE.MeshBasicMaterial({ map: texSeule(ten), side: THREE.DoubleSide, toneMapped: false })); mt.userData.k = c;
      world.add(new THREE.Mesh(g, mt)); HO_BO.push(mt);
    }
  }
}
// v31 : mặt hồ thật (bờ theo OpenStreetMap, đã so với ảnh vệ tinh), 365 m × 726 m, thay cho dải nước kéo tới chân trời ; chinh : mặt nước đã có (chung bóng phản chiếu)
let hoChinh = null;
function dungHoXa(wy) {
  const plan = HO.nuoc.map(p => new THREE.Vector2(p[0], p[1]));
  const far = new THREE.BufferGeometry().setFromPoints(THREE.ShapeUtils.triangulateShape(plan, []).flat().map(i => H2T(plan[i].x, plan[i].y, wy)));
  far.computeBoundingSphere(); const fm = makeWater(far, hoChinh || undefined); fm.material.side = THREE.DoubleSide; world.add(fm); EAUX.push(fm); doHo(fm); hoChinh ||= fm;
  boHo(wy);
}
const DOI = await doiHen;
let VIS = null;
function dungTruong() {   // hình của trường, khi đã tải xong map
const SUA_TC = TCG.suaHinh(meta, mapBuf); mapBuf = SUA_TC.buf; const SUA_CVA = CVA.suaHinh(meta, mapBuf); mapBuf = SUA_CVA.buf;
const giuCu = !khu.pho && KHU === 'truong', goc = new Map(), lodcCu = giuCu ? (meta.lodc || []).map(c => [...c]) : null;   // chưa có thành phố : dựng thêm dãy nhà, rào, phông như cũ (« cu »)
if (giuCu) for (const gi of Object.keys(DOI.tam)) { const g = meta.groups[gi]; goc.set(g, { pos: new Float32Array(mapBuf.slice(g.offset, g.offset + 12 * g.count)), nor: new Int8Array(mapBuf.slice(g.offset + 20 * g.count, g.offset + 24 * g.count)) }); }
const DA_DOI = doiHinh(DOI, meta, mapBuf);   // v37 : lùi dãy nhà phía tây về chỗ thật
meta.groups.forEach((g, gi) => {
  if (g.tex === 'R4_WATER') {
    const geo = geoEau(g), xa = !hoChinh;
    const wm = makeWater(geo, hoChinh || undefined); world.add(wm); wm.renderOrder = -0.5; EAUX.push(wm); doHo(wm); hoChinh ||= wm;
    geo.computeBoundingBox(); if (xa) dungHoXa(geo.boundingBox.max.y);
    return;
  }
  const ti = meta.textures[g.tex];
  const kind = !g.model ? 'mur' : HERBE.test(g.tex) ? 'herbe' : ARBRE.test(g.tex) ? 'arbre' : 'objet';
  const n = g.count, o = g.offset;
  if (g.additive || g.opacity < 1) {   // rares : comme avant, un maillage à part
    if (MOI) for (let i = 0, p = new Float32Array(mapBuf, o, n * 3); i < n; i += 3) TCG.nanTam(p, null, i);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(mapBuf, o, n * 3), 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(mapBuf, o + 12 * n, n * 2), 2));
    geo.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new Int8Array(mapBuf, o + 20 * n, n * 4), 4), 3, 0, true));
    geo.setAttribute('lmuv', new THREE.BufferAttribute(new Float32Array(mapBuf, o + 24 * n, n * 2), 2));
    const mat = lmMaterial(texSeule(g.tex), g.model);
    if (ti.alpha) { mat.alphaTest = 0.5; mat.side = THREE.DoubleSide; }
    if (g.model) mat.side = THREE.DoubleSide;
    if (g.additive) { mat.transparent = true; mat.blending = THREE.AdditiveBlending; mat.depthWrite = false; }
    if (g.opacity < 1) { mat.transparent = true; mat.opacity = g.opacity; mat.depthWrite = false; mat.side = THREE.DoubleSide; }
    ajouterChunk(geo, mat, kind, g.tex, 'S|' + gi);
    return;
  }
  const pos = new Float32Array(mapBuf, o, n * 3), S = g.model ? 1280 : 2048, pt = placeTex[g.tex];
  // v14 : modèles à deux versions (bản nhiều mặt « pres » < 20 m, bản ít mặt « loin » au-delà) : numéro du modèle par triangle
  let inst = null;
  if (g.lod) { inst = new Int32Array(n / 3); let t0 = 0; for (const [k, c] of g.runs) { inst.fill(k, t0, t0 + c); t0 += c; } g.inst = inst; }
  for (let t = 0; t < n / 3; t++) {
    if (g.tex === 'OPT_BON_HOA' && laTruCu(pos, t * 9)) continue;   // v28 : hai trụ cổng cũ, thay bằng tru_cong.js
    if (SUA_TC.bo.get(g)?.[t] || SUA_CVA.bo.get(g)?.[t] || (inst && CVA.boCay(meta.lodc[inst[t]]))) continue;
    if (g.model && baoXiMang(pos, t * 9)) continue;
    if (!g.model && (laCuaCu(g.tex, pos, t * 9) || QTR.boGach(g.tex, pos, t * 9))) continue;   // v29 ; gạch chắn đường quanh trường
    const dd = DA_DOI.get(g)?.[t], bo = dd === 2 || (!dd && !g.model && boVe(g.tex, pos, t * 9)) || (inst && (TN_boCay(meta.lodc[inst[t]]) || QTR.boCay(meta.lodc[inst[t]])));   // v37 : rào, phông nền ở các đầu phố
    const nhet = (p, loai) => {
    const i = t * 9, x = (p[i] + p[i + 3] + p[i + 6]) / 3, z = (p[i + 2] + p[i + 5] + p[i + 8]) / 3;
    const k = `${kind}${g.lod ? ':' + g.lod : ''}|${pt.tab.w}x${pt.tab.h}|${ti.alpha ? 1 : 0}|${g.model ? 1 : 0}|${Math.floor(x / S)}|${Math.floor(z / S)}${loai}`;
    let l = LOTS.get(k); if (!l) LOTS.set(k, l = { cle: k, loai, kind, lod: g.lod, tab: pt.tab, alpha: ti.alpha, model: g.model, parts: [], n: 0 });
    let last = l.parts.at(-1); if (!last || last.g !== g) l.parts.push(last = { g, tris: [] });
    last.tris.push(t); l.n += 3;
    };
    if (giuCu && (dd || bo)) nhet(goc.get(g)?.pos || pos, '|cu');
    if (!bo) nhet(pos, dd ? '|doi' : '');
  }
});
const MATS = new Map();
for (const l of LOTS.values()) {
  const m = l.n, P = new Float32Array(m * 3), U = new Float32Array(m * 2), N = new Int8Array(m * 4), L = new Float32Array(m * 2), C = new Float32Array(m);
  const CE = l.lod ? new Float32Array(m * 3) : null;
  let v = 0;
  for (const { g, tris } of l.parts) {
    const n = g.count, o = g.offset, couche = placeTex[g.tex].couche;
    const cu = l.loai === '|cu' && goc.get(g), pos = cu ? cu.pos : new Float32Array(mapBuf, o, n * 3), uv = new Float32Array(mapBuf, o + 12 * n, n * 2);
    const nor = cu ? cu.nor : new Int8Array(mapBuf, o + 20 * n, n * 4), lm = new Float32Array(mapBuf, o + 24 * n, n * 2);
    for (const t of tris) for (let j = 0; j < 3; j++, v++) {
      const s = t * 3 + j;
      P[v * 3] = pos[s * 3]; P[v * 3 + 1] = pos[s * 3 + 1]; P[v * 3 + 2] = pos[s * 3 + 2];
      U[v * 2] = uv[s * 2]; U[v * 2 + 1] = uv[s * 2 + 1]; L[v * 2] = lm[s * 2]; L[v * 2 + 1] = lm[s * 2 + 1];
      N[v * 4] = nor[s * 4]; N[v * 4 + 1] = nor[s * 4 + 1]; N[v * 4 + 2] = nor[s * 4 + 2];
      C[v] = couche;
      if (CE) { const c = (cu ? lodcCu : LODC)[g.inst[t]], dx = MOI ? TCG.nx(c[0], -c[2]) - c[0] : 0; P[v * 3] += dx; CE[v * 3] = c[0] + dx; CE[v * 3 + 1] = c[1]; CE[v * 3 + 2] = c[2]; }
    }
  }
  if (MOI && !CE) for (let i = 0; i < m; i += 3) TCG.nanTam(P, U, i);   // v38 : dãy nhà, hè đi theo đường Thanh Niên thật
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(U, 2));
  geo.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(N, 4), 3, 0, true));
  geo.setAttribute('lmuv', new THREE.BufferAttribute(L, 2));
  geo.setAttribute('couche', new THREE.BufferAttribute(C, 1));
  if (CE) geo.setAttribute('centre', new THREE.BufferAttribute(CE, 3));
  const mk = `${l.tab.w}x${l.tab.h}|${l.alpha ? 1 : 0}|${l.model ? 1 : 0}${l.lod ? '|' + l.lod : ''}`;
  let mat = MATS.get(mk);
  if (!mat) {
    mat = lmMaterial(null, l.model, l.tab.tex);
    if (l.alpha) { mat.alphaTest = 0.5; mat.side = THREE.DoubleSide; }
    if (l.model) mat.side = THREE.DoubleSide;
    mat.customProgramCacheKey = () => 'tab' + (l.model ? 'M' : '') + (l.alpha ? 'A' : '') + (l.lod || '');
    if (l.lod) matLod(mat, l.lod);
    MATS.set(mk, mat);
  }
  ajouterChunk(geo, mat, l.kind, mk, l.cle);
  if (l.lod) CHUNKS.at(-1).lod = l.lod;
  if (l.loai) CHUNKS.at(-1).loai = l.loai;
}
LOTS.clear();
for (const k in bitmaps) if (!texCache[k]) { bitmaps[k].close?.(); delete bitmaps[k]; }
docVis(); CULL.total = CHUNKS.length;
}
for (const k of TEX_PHO) texSeule(k);   // v37

// réglages de performance (panneau Cài đặt), gardés d'une visite à l'autre
// Nạp trước : ảnh của mọi vật (nhà, xe, đồ vỉa hè…) chỉ được gửi lên card lần đầu vật lọt vào khung nhìn → khi chạy nhanh, cứ vài giây lại một khung phải gửi 1–20 MB, giật.
// Ở đây gửi dần các ảnh chưa lên card, vật gần trước, mỗi khung tối đa ~4 MB (một ảnh to hơn thì gửi riêng một khung). Quét lại cảnh mỗi 2 giây.
const NAP = { ds: [], luc: 0 }; function napTruoc() {
  const t = performance.now(); if (t - NAP.luc > 2000) { NAP.luc = t; const M = new Map(), c = camera.getWorldPosition(new THREE.Vector3()), v = new THREE.Vector3();
    scene.traverse(o => { if (!o.material) return; for (const m of [].concat(o.material)) for (const k in m) { const x = m[k]; if (!x?.isTexture || x.isRenderTargetTexture || !(x.version > 0) || renderer.properties.get(x).__version === x.version) continue; const im = x.image; if (!im || im.complete === false || !(im.width > 0)) continue;
      const d = o.getWorldPosition(v).distanceToSquared(c); if (!M.has(x) || M.get(x) > d) M.set(x, d); } });
    NAP.ds = [...M].sort((a, b) => b[1] - a[1]).map(e => e[0]); }
  let b = 0; while (NAP.ds.length && b < 4e6) { const x = NAP.ds.pop(); if (renderer.properties.get(x).__version === x.version) continue; const im = x.image, n = im.width * im.height * 4 * (x.isDataArrayTexture ? im.depth || 1 : 1); if (b && b + n > 4e6) { NAP.ds.push(x); break; } renderer.initTexture(x); b += n; } }
const PERF_DEF = { suong: false, tia: false, loa: false, nuong: !MOBILE, res: 1, xa: 12000, lod: 50, refl: 'dep', herbe: true, cay: true, bong: true, vis: true, nan: !MOBILE, kinh: true, anh: true, xacua: 50, cotXa: true, nha1: false, nhaXa: 120, lc1: true, che: true, dayAnh: true, matNet: true, mat2k: false };   // nan, kinh, anh, xacua : cua_lop.js (điện thoại : nan hoa nhẹ sẵn)
const PERF = { ...PERF_DEF };
const HU = taoHieuUng(renderer, () => { const n = sunDisc.visible && sunDisc.position.y > camPos.y; return { suong: PERF.suong && n, tia: PERF.tia && n, loa: PERF.loa && n, sun: sunDisc.position }; });   // hiệu ứng màn hình ; tắt khi trời tối
if (/vung=ngasau/.test(location.search)) { const f = () => setTimeout(bangThu, 500); document.readyState === 'complete' ? f() : addEventListener('load', f); }
try { Object.assign(PERF, JSON.parse(localStorage.getItem('lycee-hieunang') || '{}')); } catch {}
globalThis.__lc1 = PERF.lc1 !== false; globalThis.__matNet = PERF.matNet !== false; globalThis.__mat2k = !!PERF.mat2k;   // nha.js theoGan : tải tờ mặt tiền nét khi lại gần (tắt : chỉ dùng bản 512)
 globalThis.__dayAnh = PERF.dayAnh !== false;   // nha.js đọc lúc dựng nhà (đổi xong phải tải lại trang)
const CULL = { vus: 0, total: CHUNKS.length, tris: 0, ligne: null, idx: -2, ok: false };
// table de visibilité précalculée (outils/vis.py) : pour chaque case de 256 unités où l'œil peut se trouver,
// les morceaux de la map qu'on peut voir de là ; les autres (cachés derrière les murs) ne sont pas dessinés
function docVis() {
  const b = visBuf; visBuf = null; if (!b) return;
  try {
    const hl = new Uint32Array(b, 0, 1)[0], h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, hl)));
    const n = h.nx * h.ny * h.nz, index = new Int32Array(b, 4 + hl, n), rows = new Uint8Array(b, 4 + hl + 4 * n);
    const pos = new Map(h.keys.map((k, i) => [k, i]));
    let manque = 0;
    for (const ch of CHUNKS) { const i = pos.get(ch.cle.replace('|cu', '')); if (i === undefined) manque++; else ch.bit = i; }
    if (manque) console.warn('vis.bin :', manque, 'morceaux inconnus (toujours dessinés)');
    VIS = { ...h, index, rows };
  } catch (e) { console.warn('vis.bin illisible', e); }
}
if (KHU === 'truong') dungTruong(); else dungHoXa(-24);   // −24 : mặt nước hồ trong map trường
function visLigne(x, y, z) {   // repère three.js
  if (x < -2900) return -1;   // v37 : dãy nhà che khuất đã lùi đi, bảng tính sẵn không còn đúng ở phía này
  const a = Math.floor((x - VIS.x0) / VIS.cell), b = Math.floor((y - VIS.y0) / VIS.cell), c = Math.floor((z - VIS.z0) / VIS.cell);
  if (a < 0 || b < 0 || c < 0 || a >= VIS.nx || b >= VIS.ny || c >= VIS.nz) return -1;
  return VIS.index[(b * VIS.nz + c) * VIS.nx + a];
}
const _cam = new THREE.Vector3();
let TC = null;   // v37 : nhìn từ trên cao (tren_cao.js)
function majVisibles() {
  _cam.copy(camPos); const cao = !!TC?.on;
  napTruoc(); TPh.ck ||= globalThis.__ck = taoCheKhuat({ renderer, scene, goc: world, MET: 39.37 }); TPh.ck.khung(!cao && PERF.che !== false);   // bỏ vẽ vật bị che (che_khuat.js) : thành phố, xe chạy…
  { const X = window.__xe?.XE || [], D = TPh.ckXe ||= []; if (!D.gan) { D.gan = 1; TPh.ck.dong(() => D); } D.length = 0;   // xe chạy : bị che thì thôi vẽ thân xe (x.o) ; x.g và bóng dưới xe vẫn để xe.js lo
    for (const x of X) { const e = x.ckE ||= { m: x.o, dong: 1 }; e.xaOk = x.g.visible && !cao; if (e.xaOk) D.push(e); x.o.visible = cao || !(x.g.visible && TPh.ck.an(e)); } }
  TPh.khung(cao); const xa = cao ? 1e9 : PERF.xa * (1 + 2 * TPh.k);   // v37 : ra khỏi map trường thì nhìn xa hơn
  for (const m of HO_REM) m.visible = TPh.k < .6 && !khu.pho; for (const m of REM_CHAN) m.visible = !khu.pho;
  let ligne = null;
  if (VIS && PERF.vis && !cao) { const r = visLigne(_cam.x, _cam.y, _cam.z); if (r >= 0) ligne = VIS.rows.subarray(r * VIS.bytes, (r + 1) * VIS.bytes); }
  CULL.ok = !!ligne;
  let vus = 0, tris = 0;
  for (const ch of CHUNKS) {
    const d = _cam.distanceTo(ch.c) - ch.r;
    let v = d < Math.min(xa, ch.dmax);
    if (ch.loai && (ch.loai === '|cu') === khu.pho) v = false;   // nhà, rào cũ khi chưa có thành phố ; nhà đã lùi khi có thành phố
    if (v && ch.lod === 'pres' && d >= U_LOD.uLodR.value) v = false;
    if (v && ch.kind === 'herbe' && !PERF.herbe) v = false;
    if (v && ch.kind === 'arbre' && (!PERF.cay || (cao && d > 40000))) v = false;
    if (cao && ch.r < TC.d * .003) v = false;   // chỉ còn nhỏ hơn một điểm ảnh   // tắt hết cây (để đo)
    if (v && ligne && ch.bit >= 0 && !(ligne[ch.bit >> 3] & (1 << (ch.bit & 7)))) v = false;
    ch.mesh.visible = v;
    if (v) { vus++; tris += ch.mesh.geometry.attributes.position.count / 3; }
  }
  if (window.__lieu) window.__lieu.groupe.visible = PERF.cay;
  const toi = SK?.actif && SK.k > .5;   // v36 (anh LE) : đêm diễn trời tối, cây và đồ vật cách trên 8 m dùng bản nhẹ
  U_LOD.uLodR.value = (toi ? Math.min(8, +PERF.lod || 50) : +PERF.lod || 50) * 39.37;   // khoảng cách dùng mô hình đầy đủ (Cài đặt → Hiệu năng)
  CULL.vus = vus; CULL.tris = tris;
  // brume : finit avant la limite de tầm nhìn, pour que les morceaux lointains ne disparaissent pas d'un coup
  // (le brouillard de three.js travaille dans le repère de la caméra : divisé par l'agrandissement du rig en VR / đá cầu)
  const ech = camera.matrixWorld.getMaxScaleOnAxis() || 1;
  if (cao) { scene.fog.near = TC.d * 3; scene.fog.far = TC.d * 8; for (const e of EAUX) { e.material.uniforms.uFogN.value = TC.d * 3; e.material.uniforms.uFogF.value = TC.d * 8; } return; }
  const kn = TPh.kn ?? TPh.k, fF = Math.min(12000 * (1 + 2 * kn), PERF.xa * (1 + 2 * kn)), fN = Math.min(3000 * (1 + 2 * kn), fF * 0.3);
  scene.fog.far = fF / ech; scene.fog.near = fN / ech;
  // v31 : mặt hồ không chìm vào sương (trước đây mép nước bên kia thành một vệt trắng) : bờ bên kia là ảnh thật, đã có sẵn sương
  for (const e of EAUX) { e.material.uniforms.uFogN.value = 40000; e.material.uniforms.uFogF.value = 90000; }
}
// vỏ rỗng, dungThanhPho đổ đầy khi thành phố đã tải
const TPh = { k: 0, nhom: { visible: false }, J: { duong: [], ten: [] }, o: [], SO: [], NHA: [], tenPho: () => '', khung() {} };
const NANG_PHO = sunAt(+new URLSearchParams(location.search).get('nang') || (DU ? GIO_NUONG : 9.5));
const dungPho = TP => dungThanhPho(TP, { TPh, DOI, world, texSeule, patchPost, HO_BO, sunDir: NANG_PHO, camPos, PERF, scene, maxAniso, renderer, MOBILE });   // có ánh sáng nướng sẵn thì nắng ngoài phố lúc 7 giờ như trong trường, không thì 9 giờ 30, thử giờ khác : ?nang=7
addEventListener('frame', majVisibles);
addEventListener('frame', () => { denTheoGio(TOI.k > 0 ? TOI.k : 1 - smooth(-2, 3, Math.asin(sunDir[2]) * 180 / Math.PI), mauBo, (1 - 0.45 * TOI.k) * (TOI.dem ? DEM_PHO : 1)); for (const m of HO_BO) { m.color.copy(mauBo).multiplyScalar((m.userData.k ?? 1) * (1 - 0.45 * TOI.k) * (TOI.dem ? DEM_PHO : 1)); if (m.userData.mau) m.color.multiply(m.userData.mau); } });

// ---------- collisions : brosses convexes (traçage de boîte façon Quake) ----------
const C = meta.collision;
// v29 : thêm khối va chạm của tường mới, và một hộp cho mỗi ô cửa ra vào (tắt đi khi cửa mở)
const CUA_HOP = CUA.o.map((o, i) => ({ o, i })).filter(({ o }) => o.loai === 'D').map(({ o, i }) => {
  const [nx, ny] = o.n, dx = -ny * o.w / 2, dy = nx * o.w / 2, xs = [], ys = [];   // dọc tường : UP × n
  for (const s of [-1, 1]) for (const t of [0, -o.day]) { xs.push(o.p[0] + dx * s + nx * t); ys.push(o.p[1] + dy * s + ny * t); }
  const lo = [Math.min(...xs), Math.min(...ys), o.p[2]], hi = [Math.max(...xs), Math.max(...ys), o.p[2] + o.h], d = nx * o.p[0] + ny * o.p[1], e = -ny * o.p[0] + nx * o.p[1];
  return { i, lo, hi, pl: [[nx, ny, 0, d], [-nx, -ny, 0, o.day - d], [-ny, nx, 0, e + o.w / 2], [ny, -nx, 0, o.w / 2 - e], [0, 0, 1, hi[2]], [0, 0, -1, -lo[2]],
    [1, 0, 0, hi[0]], [-1, 0, 0, -lo[0]], [0, 1, 0, hi[1]], [0, -1, 0, -lo[1]]] };
});
const KHOI_MOI = [...CUA.them, ...CUA_HOP.map(h => [h.lo, h.hi, h.pl]), ...KHOI_LOP, ...KHOI_T2], NTR = C.count + KHOI_MOI.length;
// NTR khối đầu là của trường (để dành chỗ khi chưa tải trường), sau đó là thành phố và các rào tạm ; mảng nới ra khi cần
let NB = 0, NMAT = 0, bInfo = new Float32Array(0), bInfoI = new Int32Array(0), bStart = new Int32Array(0), planes = new Float32Array(0), stamp = new Int32Array(0), LUON = [];   // bInfo : mins(3) maxs(3) nplanes(int) ; LUON : mặt đất thành phố, quá rộng cho lưới, xét riêng
const noi = (cu, n) => { const m = new cu.constructor(n); m.set(cu); return m; };
function moRong(nb, nm) { bInfo = noi(bInfo, (NB + nb) * 7); bInfoI = new Int32Array(bInfo.buffer); bStart = noi(bStart, NB + nb); stamp = noi(stamp, NB + nb); planes = noi(planes, (NMAT + nm) * 4); NB += nb; NMAT += nm; }
const boKhoi = i => { bInfo[i * 7] = 1e9; bInfo[i * 7 + 3] = -1e9; };
const CELL = 256, grid = new Map(), cellKey = (x, y) => x * 65536 + y;
function vaoLuoi(i) {
  if (bInfo[i * 7] > bInfo[i * 7 + 3]) return;
  const x0 = Math.floor(bInfo[i * 7] / CELL), y0 = Math.floor(bInfo[i * 7 + 1] / CELL);
  const x1 = Math.floor(bInfo[i * 7 + 3] / CELL), y1 = Math.floor(bInfo[i * 7 + 4] / CELL);
  for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) {
    const k = cellKey(x, y); let a = grid.get(k); if (!a) grid.set(k, a = []); if (!a.includes(i)) a.push(i);
  }
}
function themKhoi(ds, luon = []) {   // ds, luon : [mins, maxs, các mặt] ; trả về số thứ tự các khối
  const tat = [...ds, ...luon]; let i = NB, p = NMAT; moRong(tat.length, tat.reduce((a, k) => a + k[2].length, 0));
  return tat.map(([lo, hi, pl], j) => { bInfo.set([...lo, ...hi], i * 7); bInfoI[i * 7 + 6] = pl.length; bStart[i] = p; planes.set(pl.flat(), p * 4); p += pl.length; if (j < ds.length) vaoLuoi(i); else LUON.push(i); return i++; });
}
moRong(NTR, C.planes + KHOI_MOI.reduce((a, k) => a + k[2].length, 0)); for (let i = 0; i < NTR; i++) boKhoi(i);
// v37 : mở các đầu phố, lùi khối của dãy nhà phía tây (chỉ khi có thành phố)
let GOC_NAN = null;   // v38 : trường tải trước thành phố thì giữ khối lúc chưa nắn, để khi có phố còn nhận ra rào cũ ở đầu phố (so theo toạ độ gốc)
function nanTruong() { const them = TCG.nanKhoi(bInfo, C.count, bInfoI, bStart, planes, boKhoi); return them.length ? themKhoi(them) : []; }   // v38 : dãy nhà, hè đi theo đường
function khoiDauPhoSau() {
  if (!GOC_NAN) { khoiDauPho(); return; } const g = GOC_NAN; GOC_NAN = null; g.them.forEach(boKhoi); const cc = COT.khoi.map(i => bInfo[i * 7]); bInfoI.set(g.b); COT.khoi.forEach((i, j) => { bInfo[i * 7] = cc[j]; }); planes.set(g.p); khoiDauPho(); nanTruong(); for (let i = 0; i < C.count; i++) vaoLuoi(i);
}
function khoiDauPho() { for (let i = 0; i < C.count; i++) if (boCham(bInfo, i)) boKhoi(i); doiKhoi(DOI, bInfo, bInfoI, bStart, planes); for (const i of DOI.khoi) vaoLuoi(i); }
function khoiTruong() {
bInfoI.set(new Int32Array(mapBuf, C.offset, C.count * 7));
planes.set(new Float32Array(mapBuf, C.planeOffset, C.planes * 4));
KHOI_MOI.forEach(([lo, hi, pl], j) => { bInfo.set([...lo, ...hi], (C.count + j) * 7); bInfoI[(C.count + j) * 7 + 6] = pl.length; });
for (let i = 0, p = 0; i < NTR; i++) { bStart[i] = p; p += bInfoI[i * 7 + 6]; }
KHOI_MOI.forEach(([, , pl], j) => planes.set(pl.flat(), bStart[C.count + j] * 4));
{ let bo = 0;   // khối cũ phải bỏ (tường có cửa vẽ, khung cửa cũ)
  for (let i = 0; i < C.count; i++) if (CUA.bo.some(h => h.every((v, k) => Math.abs(bInfo[i * 7 + k] - v) < .15))) { boKhoi(i); bo++; }
  if (bo < CUA.bo.length) console.warn('cửa lớp : thiếu khối va chạm cũ', bo, '/', CUA.bo.length); }
for (let i = 0; i < C.count; i++) {   // v28 : va chạm của hai trụ cổng theo kích thước trụ mới
  const b = bInfo.subarray(i * 7, i * 7 + 6), t = TRU_CU.find(({ lo, hi }) => [...lo, ...hi].every((v, k) => Math.abs(b[k] - v) < .1)); if (!t) continue;
  b.set(t.moi); t.xong = true;
  for (let j = bStart[i]; j < bStart[i] + bInfoI[i * 7 + 6]; j++) for (let k = 0; k < 3; k++) {   // khối hộp : mỗi mặt vuông góc một trục
    if (planes[j * 4 + k] > .99) planes[j * 4 + 3] = t.moi[3 + k]; else if (planes[j * 4 + k] < -.99) planes[j * 4 + 3] = -t.moi[k];
  }
}
if (!TRU_CU.every(t => t.xong)) console.warn('trụ cổng : không thấy khối va chạm cũ');
{ const trong = (v, k) => v >= COT.lo[k] - .1 && v <= COT.hi[k] + .1;
  for (const { mesh } of CHUNKS) { const q = mesh.geometry.attributes.position, a = q.array; if (mesh.geometry.index || q.isInterleavedBufferAttribute) continue;
    for (let i = 0; i < a.length; i += 9) if ([0, 3, 6].every(j => trong(a[i + j], 0) && trong(-a[i + j + 2], 1) && trong(a[i + j + 1], 2))) COT.phan.push({ q, i, cu: a.slice(i, i + 9) }); }
  for (let i = 0; i < NB; i++) if ([0, 1, 2].every(k => Math.abs(bInfo[i * 7 + k] - COT.lo[k]) < .1 && Math.abs(bInfo[i * 7 + 3 + k] - COT.hi[k]) < .1)) COT.khoi.push(i);
  if (!COT.phan.length || !COT.khoi.length) console.warn('cột cờ : không thấy', COT.phan.length, COT.khoi.length); }
for (let i = 0; i < C.count; i++) if (boKhoiT2(bInfo, i) || QTR.boKhoiGach(bInfo, i)) boKhoi(i);   // T2 ; gạch chắn đường quanh trường
TCG.suaKhoi(bInfo, C.count, bInfoI, bStart, planes, boKhoi); CVA.suaKhoi(bInfo, bInfoI, bStart, planes, boKhoi);
if (khu.pho) khoiDauPho();
if (MOI && !khu.pho) GOC_NAN = { b: bInfoI.slice(0, C.count * 7), p: planes.slice(0, C.planes * 4), them: [] };
const idNan = nanTruong(); if (GOC_NAN) GOC_NAN.them = idNan;
for (let i = 0; i < NTR; i++) vaoLuoi(i);
}
// cửa ra vào thứ i (trong CUA.o) : chan = true thì không đi qua được
const chanCua = (i, chan) => { const j = CUA_HOP.findIndex(h => h.i === i); if (j >= 0) bInfo[(C.count + CUA.them.length + j) * 7] = chan ? CUA_HOP[j].lo[0] : 1e9; };
// v30 (anh LE) : cột cờ đứng giữa sân khấu : ẩn đi (cả va chạm) khi có chương trình, hết thì hiện lại
const COT = { lo: [-316, 748, 40], hi: [-312, 752, 480], an: false, phan: [], khoi: [] };
function anCot(an) {
  if (an === COT.an) return; COT.an = an;
  for (const { q, i, cu } of COT.phan) { if (an) for (let j = 0; j < 9; j++) q.array[i + j] = cu[j % 3]; else q.array.set(cu, i); q.needsUpdate = true; }
  for (const i of COT.khoi) bInfo[i * 7] = an ? 1e9 : COT.lo[0];
}
let stampN = 0;

// ---- nối hai khu
let nhomTC = null; const ganTC = () => { if (!nhomTC) return; TPh.nhom.add(nhomTC); TPh.bong?.moi(); };   // vào chung nhóm thành phố để đổ bóng nắng
let raoTam = [];   // tường vô hình ở ranh giới khi khu bên kia chưa có
async function moPho() {
  const TP = await taiPho(); if (vaoRoi) { baoTai('Đang dựng thành phố…'); await new Promise(r => setTimeout(r, 60)); }
  dungPho(TP); if (VUNG) { catVung(); for (const t of [3000, 10000, 25000, 60000]) setTimeout(catVung, t); } khu.pho = true; ganTC(); themKhoi(TP.khoi, TP.luon); if (khu.truong) khoiDauPhoSau();
  for (let i = CHUNKS.length - 1; i >= 0; i--) if (CHUNKS[i].loai === '|cu') { const { mesh } = CHUNKS.splice(i, 1)[0]; world.remove(mesh); mesh.geometry.dispose(); }
  CULL.total = CHUNKS.length; xongKhu('pho');
}
async function moTruong() {
  if (!mapBuf) await taiTruong(); if (vaoRoi) { baoTai('Đang dựng trường…'); await new Promise(r => setTimeout(r, 60)); }
  if (KHU !== 'truong') { dungTab(); dungTruong(); } khoiTruong(); themKhoi([...TCG.khoi(), ...CVA.khoi()]); world.add(CVA.dung(lmMaterial, maxAniso)); if (!khu.pho) CVA.dungCay(world, m => { patchPost(m); HO_BO.push(m); return m; }); world.add(nhomTC = TCG.dung({ patchPost, HO_BO, sunDir: NANG_PHO, maxAniso })); if (khu.pho) ganTC(); khu.truong = true; mapBuf = null; if (vaoRoi) { setLightmapHour(hour); datMoc(); } xongKhu('truong');
}
function xongKhu(k) { raoTam.forEach(boKhoi); raoTam = []; for (const m of datTam) m.visible = false; tpHen = null; baoTai(''); dispatchEvent(new Event('khu-' + k)); }
// gọi khi cần khu k (trường, thành phố) : tải và dựng nếu chưa có
const canKhu = k => khu[k] ? Promise.resolve() : (khu.hen[k] ||= (k === 'pho' ? moPho() : moTruong()).catch(e => { console.warn('khu', k, e); khu.hen[k] = null; khu.lui = performance.now() + 15000; baoTai(''); indice(`Chưa tải được ${k === 'pho' ? 'thành phố' : 'trường'}: kiểm tra mạng nhé.`, 5000); throw e; }));
const khuCua = (x, y) => cachTruong(DOI, x, y) > 0 ? ['pho'] : VUNG_TRUONG.some(([a, b, c, d]) => x >= a && x <= b && y >= c && y <= d) ? ['truong'] : ['truong', 'pho'];   // dãy nhà đã lùi : của trường, nhưng đứng giữa phố
const canCho = (x, y) => Promise.all(khuCua(x, y).map(canKhu));
const datTam = [];
await canKhu(KHU);
if (KHU === 'truong') raoTam = themKhoi([hop(-3530, 1250, 100, 6000, 0, -400, 2000)]);   // phía tây ; các đầu phố khác còn rào cũ của map
else {
  raoTam = themKhoi(VUNG_TRUONG.map(([a, b, c, d]) => hop((a + b) / 2, (c + d) / 2, b - a, d - c, 0, -400, 2000)));
  for (const [a, b, c, d] of VUNG_TRUONG) { const m = new THREE.Mesh(new THREE.PlaneGeometry(b - a, d - c).rotateX(-Math.PI / 2), patchPost(new THREE.MeshBasicMaterial({ color: 0x8f8a7c, toneMapped: false }))); m.position.set((a + b) / 2, 20, -(c + d) / 2); m.userData.k = .8; world.add(m); datTam.push(m); }   // nền tạm chỗ trường
}
// đầu phố của map trường : đến gần thì tải thành phố ; từ thành phố về cách trường 150 m thì tải trường
const DAU_PHO = [[1364, 6560, 3000], [1364, -4705, 3000], [-3430, 1898, 1500], [-2880, -128, 1100], [-2240, -800, 1100]];
let hoiKhu = 0;
addEventListener('frame', () => {
  const g = performance.now(); if (g < hoiKhu || !playing && !vr.on) return; hoiKhu = g + 300; if (khu.pho && khu.truong || g < (khu.lui || 0) || XS?.actif) return;
  const [x, y] = P.pos;
  if (!khu.pho && DAU_PHO.some(([a, b, r]) => Math.hypot(a - x, b - y) < r)) canKhu('pho').catch(() => {});
  if (!khu.truong && cachTruong(DOI, x, y) < 6000) canKhu('truong').catch(() => {});
});
// nhảy tới một chỗ : khu ở đó phải có rồi mới đặt người xuống
function diDen(pos, yaw) {
  const k = khuCua(pos[0], pos[1]), den = () => { P.pos = [...pos]; P.vel = [0, 0, 0]; P.yaw = yaw; P.eyeZ = pos[2]; };
  if (k.every(e => khu[e])) den(); else return canCho(pos[0], pos[1]).then(den, () => {});
}

// trace la boîte du joueur de s vers e ; renvoie fraction, normale, position finale
function trace(s, e, ext = EXT) {   // ext : demi-taille de la boîte (v7 : petite boîte pour la caméra à la 3e personne)
  const res = { frac: 1, n: null, start: false };
  const lo = [0, 0, 0], hi = [0, 0, 0];
  for (let k = 0; k < 3; k++) { lo[k] = Math.min(s[k], e[k]) - ext[k] - 1; hi[k] = Math.max(s[k], e[k]) + ext[k] + 1; }
  stampN++;
  const cx0 = Math.floor(lo[0] / CELL), cx1 = Math.floor(hi[0] / CELL), cy0 = Math.floor(lo[1] / CELL), cy1 = Math.floor(hi[1] / CELL);
  for (let cx = cx0; cx <= cx1 + 1; cx++) for (let cy = cy0; cy <= cy1; cy++) {
    if (cx > cx1 && cy > cy0) break;
    const list = cx > cx1 ? LUON : grid.get(cellKey(cx, cy)); if (!list) continue;
    for (const b of list) {
      if (stamp[b] === stampN) continue; stamp[b] = stampN;
      const bi = b * 7;
      if (bInfo[bi] > hi[0] || bInfo[bi + 3] < lo[0] || bInfo[bi + 1] > hi[1] || bInfo[bi + 4] < lo[1] || bInfo[bi + 2] > hi[2] || bInfo[bi + 5] < lo[2]) continue;
      let enter = -1, leave = 1, hn = -1, startOut = false, out = false;
      const np = bInfoI[bi + 6], p0 = bStart[b];
      for (let j = 0; j < np; j++) {
        const q = (p0 + j) * 4, nx = planes[q], ny = planes[q + 1], nz = planes[q + 2];
        const dist = planes[q + 3] + Math.abs(nx) * ext[0] + Math.abs(ny) * ext[1] + Math.abs(nz) * ext[2];
        const d1 = nx * s[0] + ny * s[1] + nz * s[2] - dist, d2 = nx * e[0] + ny * e[1] + nz * e[2] - dist;
        if (d1 > 0) startOut = true;
        if (d1 > 0 && (d2 >= EPS || d2 >= d1)) { out = true; break; }
        if (d1 <= 0 && d2 <= 0) continue;
        if (d1 > d2) { const f = (d1 - EPS) / (d1 - d2); if (f > enter) { enter = f; hn = q; } }
        else { const f = (d1 + EPS) / (d1 - d2); if (f < leave) leave = f; }
      }
      if (out) continue;
      if (!startOut) { res.start = true; continue; }       // déjà dedans : on laisse sortir
      if (enter < leave && enter > -1 && hn >= 0) {
        const f = Math.max(0, enter);
        if (f < res.frac) { res.frac = f; res.n = [planes[hn], planes[hn + 1], planes[hn + 2]]; }
      }
    }
  }
  res.end = [s[0] + (e[0] - s[0]) * res.frac, s[1] + (e[1] - s[1]) * res.frac, s[2] + (e[2] - s[2]) * res.frac];
  return res;
}

// ---------- joueur ----------
const startEnt = meta.entities.find(e => e.classname === 'info_player_deathmatch') || meta.entities.find(e => e.classname === 'info_player_start');
const P = { pos: [...(startEnt ? startEnt.origin : [0, 0, 100])], vel: [0, 0, 0], yaw: 180, pitch: 0, ground: false, fly: false, eyeZ: 0 };
P.pos[2] += 4;
const saved = window.claude?.hot?.data;
if (saved?.pos) Object.assign(P, { pos: saved.pos, yaw: saved.yaw, pitch: saved.pitch });
window.claude?.hot?.snapshot?.(() => ({ pos: P.pos, yaw: P.yaw, pitch: P.pitch, found: [...found] }));
P.eyeZ = P.pos[2];

function clipVel(v, n, over = 1.001) {
  const b = (v[0] * n[0] + v[1] * n[1] + v[2] * n[2]) * over;
  return [v[0] - n[0] * b, v[1] - n[1] * b, v[2] - n[2] * b];
}
function slideMove(pos, vel, dt) {
  let t = dt; const hit = []; let blocked = false;
  for (let bump = 0; bump < 4 && t > 0; bump++) {
    const end = [pos[0] + vel[0] * t, pos[1] + vel[1] * t, pos[2] + vel[2] * t];
    const tr = trace(pos, end);
    pos = tr.end;
    if (tr.frac === 1) break;
    blocked = true; t *= 1 - tr.frac; hit.push(tr.n);
    vel = clipVel(vel, tr.n);
    for (const n of hit) if (n !== tr.n && vel[0] * n[0] + vel[1] * n[1] + vel[2] * n[2] < 0) {
      // coin : on glisse le long de l'arête
      const d = [tr.n[1] * n[2] - tr.n[2] * n[1], tr.n[2] * n[0] - tr.n[0] * n[2], tr.n[0] * n[1] - tr.n[1] * n[0]];
      const l = Math.hypot(...d) || 1, s = (vel[0] * d[0] + vel[1] * d[1] + vel[2] * d[2]) / (l * l);
      vel = [d[0] * s, d[1] * s, d[2] * s];
    }
  }
  return { pos, vel, blocked };
}
function stepSlideMove(dt) {
  const a = slideMove(P.pos, P.vel, dt);
  if (!a.blocked) return a;
  // essai en montant une marche
  const up = trace(P.pos, [P.pos[0], P.pos[1], P.pos[2] + STEP]);
  const b = slideMove(up.end, P.vel, dt);
  const stepUp = up.end[2] - P.pos[2];
  const dn = trace(b.pos, [b.pos[0], b.pos[1], b.pos[2] - stepUp]);
  if (dn.frac < 1 && dn.n[2] < 0.7) return a;
  const da = Math.hypot(a.pos[0] - P.pos[0], a.pos[1] - P.pos[1]), db = Math.hypot(dn.end[0] - P.pos[0], dn.end[1] - P.pos[1]);
  if (db > da + 0.1) return { pos: dn.end, vel: [b.vel[0], b.vel[1], a.vel[2]], blocked: true };
  return a;
}

const keys = new Set();
const vr = { on: false, cb: false, walk: false, menu: false, yaw: 0 };
const touch = { mx: 0, my: 0 };
let speedMul = 1;
try { speedMul = +(localStorage.getItem('lycee-vitesse2') || 1) || 1; } catch {}
function wish() {
  if (vr.menu) return [vr.walk ? 1 : 0, 0];
  const k = c => keys.has(c) && !(keys.has('KeyT') && c.startsWith('Arrow'));   // T + flèches = heure, pas déplacement
  let f = (k('KeyW') || k('ArrowUp') ? 1 : 0) - (k('KeyS') || k('ArrowDown') ? 1 : 0) + touch.my + (vr.walk ? 1 : 0) + NG.tf;   // v21 : NG.tf = nghiêng điện thoại
  let r = (k('KeyD') || (!vr.on && k('ArrowRight')) ? 1 : 0) - (k('KeyA') || (!vr.on && k('ArrowLeft')) ? 1 : 0) + touch.mx;
  return [f, r];
}
// note : KeyW/KeyA = position physique, donc Z/Q sur un clavier AZERTY fonctionnent aussi

function update(dt) {
  const [f, r] = wish(), y = (SK?.huongDi ?? P.yaw) * Math.PI / 180, pi = P.pitch * Math.PI / 180;
  const fwd = [Math.cos(y), Math.sin(y)], right = [Math.sin(y), -Math.cos(y)];
  const len = Math.hypot(f, r) || 1, fn = f / Math.max(1, len), rn = r / Math.max(1, len);
  if (P.fly) {
    const sp = (keys.has('ShiftLeft') || keys.has('ShiftRight') ? FLY * 2 : FLY) * speedMul;
    P.pos[0] += (fwd[0] * Math.cos(pi) * fn + right[0] * rn) * sp * dt;
    P.pos[1] += (fwd[1] * Math.cos(pi) * fn + right[1] * rn) * sp * dt;
    P.pos[2] += (Math.sin(pi) * fn + (keys.has('Space') ? 1 : 0) - (keys.has('ControlLeft') || keys.has('KeyC') ? 1 : 0)) * sp * dt;
    P.vel = [0, 0, 0]; P.eyeZ = P.pos[2]; return;
  }
  const sp = (keys.has('ShiftLeft') || keys.has('ShiftRight') ? RUN : WALK) * speedMul;
  const wx = (fwd[0] * fn + right[0] * rn) * sp, wy = (fwd[1] * fn + right[1] * rn) * sp;
  const acc = P.ground ? 12 : 2, k = 1 - Math.exp(-acc * dt);
  P.vel[0] += (wx - P.vel[0]) * k; P.vel[1] += (wy - P.vel[1]) * k;
  if (P.ground && (keys.has('Space') || touch.jump)) { P.vel[2] = JUMP; P.ground = false; touch.jump = false; }
  if (!P.ground) P.vel[2] -= GRAV * dt;
  const wasGround = P.ground;
  const m = P.ground ? stepSlideMove(dt) : slideMove(P.pos, P.vel, dt);
  P.pos = m.pos; P.vel = m.vel;
  // contact avec le sol
  const g = trace(P.pos, [P.pos[0], P.pos[1], P.pos[2] - (wasGround && P.vel[2] <= 0 ? STEP : 2)]);
  if (g.frac < 1 && g.n[2] > 0.7 && P.vel[2] <= 1) { P.ground = true; P.pos = g.end; P.vel[2] = 0; }
  else P.ground = false;
  if (P.pos[2] < -2000) respawn();
  // lissage vertical de la caméra dans les escaliers
  P.eyeZ += (P.pos[2] - P.eyeZ) * Math.min(1, dt * 14);
  if (Math.abs(P.pos[2] - P.eyeZ) > 40) P.eyeZ = P.pos[2];
}
// v30 : tìm chỗ đứng trống quanh c (bán kính r), xa những người khác nhất có thể ; null nếu không có
function choTrong(c, r) {
  if (trace(c, c).start) return null;
  const ng = []; for (const [u, a] of MU?.autres || []) if (a.d && MU.cungTg(u, a) && Math.abs(a.d.z + EXT[2] - c[2]) < 80) ng.push(a.d);
  let hay = -1, kq = null;
  for (let i = 0; i < 30 && hay < 60; i++) {
    const g = Math.random() * 6.283, d = r * Math.sqrt(Math.random()), q = [c[0] + Math.cos(g) * d, c[1] + Math.sin(g) * d, c[2]];
    if (trace(c, q).frac < 1) continue; const s = trace(q, [q[0], q[1], q[2] - 90]); if (s.frac >= 1 || s.n?.[2] < 0.7) continue;
    const x = Math.min(60, ...ng.map(a => Math.hypot(a.x - q[0], a.y - q[1]))); if (x > hay) { hay = x; kq = s.end; }
  }
  return kq;
}
// v30 : hai người đứng trùng nhau thì mỗi người tự nhích ra
function tachNguoi(dt) {
  if (P.fly || Math.hypot(P.vel[0], P.vel[1]) > 8 || SK?.khoa || TT?.khoa || SK?.may || SK?.ct === 'chup') return;
  for (const [u, a] of MU?.autres || []) {
    const d = a.d; if (!d || d.dc || d.co || d.tb || d.bai || !MU.cungTg(u, a) || Math.abs(d.z + EXT[2] - P.pos[2]) > 50) continue;
    let x = P.pos[0] - d.x, y = P.pos[1] - d.y, l = Math.hypot(x, y); if (l > 24) continue;
    if (l < 2) { const g = (MU.uid < u ? 0 : Math.PI) + 0.7; x = Math.cos(g); y = Math.sin(g); l = 1; }
    const b = Math.min(3, 45 * dt), q = [P.pos[0] + x / l * b, P.pos[1] + y / l * b, P.pos[2] + 1]; if (trace([P.pos[0], P.pos[1], P.pos[2] + 1], q).frac === 1) { P.pos[0] = q[0]; P.pos[1] = q[1]; }
  }
}
// ?vung=ngasau : bỏ mọi khối nằm hẳn ngoài vòng ~110 m quanh Ngã Sáu (dựng xong mới bỏ) ; xe, cây, đồ vỉa hè dùng chung một lưới cả phố thì giữ
function catVung() {
  const c = H2T(-39250, -17850, 0), B = new THREE.Box3(), bo = [], g0 = scene.getObjectByName('thanh_pho'); if (!g0) return; scene.updateMatrixWorld(true);
  g0.traverse(o => { if (!(o.isMesh || o.isLine || o.isPoints) || o.isBatchedMesh || o.isInstancedMesh || !o.geometry) return; const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); if (!g.boundingBox || g.boundingBox.isEmpty()) return;
    B.copy(g.boundingBox).applyMatrix4(o.matrixWorld); const dx = Math.max(B.min.x - c.x, 0, c.x - B.max.x), dz = Math.max(B.min.z - c.z, 0, c.z - B.max.z); if (Math.hypot(dx, dz) > 4330 && B.max.x - B.min.x < 60000) bo.push(o); });
  for (const o of bo) { o.parent.remove(o); o.geometry.dispose(); }
}
const CHO_PHO = /vung=ngasau/.test(location.search) ? [-39500, -17700, 68, 0] : [-22165, -3530, 68, -75];   // ?vung=ngasau : vào thẳng Ngã Sáu   // vào thẳng thành phố : quảng trường Độc Lập
const choVao = () => { if (!khu.truong) return CHO_PHO.slice(0, 3); const o = [startEnt.origin[0], startEnt.origin[1], startEnt.origin[2] + 4]; return choTrong(o, 170) || o; };   // mỗi người vào trường ở một chỗ
let daVaoTruong = false;
const veTruong = () => canKhu('truong').then(respawn, () => {});
function respawn() { P.pos = choVao(); if (!khu.truong) P.yaw = CHO_PHO[3]; P.vel = [0, 0, 0]; P.eyeZ = P.pos[2]; }

// ---------- points d'intérêt ----------
const found = new Set(saved?.found || []);
try { for (const id of JSON.parse(localStorage.getItem('lycee-found') || '[]')) found.add(id); } catch {}
$('tot').textContent = points.length;
const markers = [];
function datMoc() {   // điểm tham quan : đặt xuống nền trường
  const geo = new THREE.OctahedronGeometry(14, 0);
  const ringG = new THREE.TorusGeometry(26, 2.5, 8, 40);
  for (const p of points) {
    // pose le repère sur le sol sous la position donnée
    const t = trace([p.x, p.y, p.z + 40], [p.x, p.y, p.z - 600]);
    const gz = t.end[2] - EXT[2];
    const grp = new THREE.Group(); grp.position.copy(H2T(p.x, p.y, gz));
    const col = new THREE.Color(found.has(p.id) ? '#9ccf7a' : '#f2c94c');
    const gem = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col })); gem.position.y = 60; gem.scale.y = 1.6;
    const ring = new THREE.Mesh(ringG, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .7 })); ring.rotation.x = -Math.PI / 2; ring.position.y = 2;
    grp.add(gem, ring); scene.add(grp);
    markers.push({ p, grp, gem, ring, gz });
  }
}
if (khu.truong) datMoc();
function setCount() { $('cnt').textContent = [...found].filter(id => points.some(p => p.id === id)).length; }
setCount();
let openPoi = null;
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function checkPoi() {
  let near = null;
  for (const m of markers) {
    const d = Math.hypot(P.pos[0] - m.p.x, P.pos[1] - m.p.y), dz = Math.abs(P.pos[2] - EXT[2] - m.gz);
    if (d < m.p.rayon && dz < 120) near = m;
  }
  if (near !== openPoi) {
    openPoi = near;
    vrShowPoi(near ? near.p : null);
    if (near) {
      $('pt').textContent = near.p.titre;
      $('px').innerHTML = esc(near.p.texte).replace(/\n/g, '<br>') + (near.p.image ? `<img src="${esc(near.p.image)}" alt="">` : '');
      $('poi').style.display = 'block';
      if (!found.has(near.p.id)) {
        found.add(near.p.id); setCount();
        near.gem.material.color.set('#9ccf7a'); near.ring.material.color.set('#9ccf7a');
        try { localStorage.setItem('lycee-found', JSON.stringify([...found])); } catch {}
      }
    } else $('poi').style.display = 'none';
  }
}

// ---------- souvenirs des visiteurs (texte + liens vers les médias) ----------
// Stockage : localStorage (version de test hors ligne). Pour un site en ligne partagé,
// remplacer `store` par une base (ex. Firestore) avec la même interface list/add/remove.
const store = {
  key: 'lycee-souvenirs',
  async list() { try { return JSON.parse(localStorage.getItem(this.key) || '[]'); } catch { return []; } },
  async add(s) { const l = await this.list(); l.push(s); localStorage.setItem(this.key, JSON.stringify(l)); },
  async remove(id) { const l = (await this.list()).filter(s => s.id !== id); localStorage.setItem(this.key, JSON.stringify(l)); },
};
const souvenirs = [];
const souvGroup = new THREE.Group(); scene.add(souvGroup);
const souvGeo = new THREE.SphereGeometry(10, 16, 12), stickGeo = new THREE.CylinderGeometry(1.2, 1.2, 50, 6);
function addSouvMarker(s) {
  const g = new THREE.Group(); g.position.copy(H2T(s.x, s.y, s.z));
  const col = new THREE.Color(s.couleur || '#e05a8a');
  const orb = new THREE.Mesh(souvGeo, new THREE.MeshBasicMaterial({ color: col })); orb.position.y = 58;
  const stick = new THREE.Mesh(stickGeo, new THREE.MeshLambertMaterial({ color: 0xdddddd })); stick.position.y = 25;
  g.add(orb, stick); souvGroup.add(g);
  souvenirs.push({ s, g, orb });
}
for (const s of await store.list()) addSouvMarker(s);

// reconnaît le type de lien pour l'afficher au mieux
function mediaHTML(url) {
  let u; try { u = new URL(url.trim()); } catch { return ''; }
  if (!/^https?:$/.test(u.protocol)) return '';
  const h = u.hostname.replace(/^www\.|^m\./, ''), e = esc(u.href);
  let id;
  if (h === 'youtu.be') id = u.pathname.slice(1);
  if (h.endsWith('youtube.com')) id = u.searchParams.get('v') || (u.pathname.match(/\/(shorts|embed)\/([\w-]+)/) || [])[2];
  if (id) return `<iframe src="https://www.youtube-nocookie.com/embed/${esc(id)}" allowfullscreen allow="autoplay; encrypted-media" referrerpolicy="strict-origin-when-cross-origin"></iframe><a class="lien" href="${e}" target="_blank" rel="noopener">Mở trên YouTube</a>`;
  if (h === 'vimeo.com' && /^\/\d+/.test(u.pathname)) return `<iframe src="https://player.vimeo.com/video${esc(u.pathname)}" allowfullscreen></iframe>`;
  const drive = u.href.match(/drive\.google\.com\/file\/d\/([\w-]+)/);
  if (drive) return `<iframe src="https://drive.google.com/file/d/${esc(drive[1])}/preview" allow="autoplay"></iframe>`;
  if (h === 'open.spotify.com') return `<iframe class="audio" src="https://open.spotify.com/embed${esc(u.pathname)}" allow="encrypted-media"></iframe>`;
  if (h === 'soundcloud.com') return `<iframe class="audio" src="https://w.soundcloud.com/player/?url=${encodeURIComponent(u.href)}"></iframe>`;
  if (/\.(jpe?g|png|gif|webp|avif)$/i.test(u.pathname)) return `<a href="${e}" target="_blank" rel="noopener"><img src="${e}" alt=""></a>`;
  if (/\.(mp3|ogg|wav|m4a)$/i.test(u.pathname)) return `<audio controls src="${e}"></audio>`;
  if (/\.(mp4|webm)$/i.test(u.pathname)) return `<video controls src="${e}"></video>`;
  return `<a class="lien" href="${e}" target="_blank" rel="noopener">${esc(h)} : mở đường dẫn</a>`;
}

// fenêtres (le jeu se met en pause, la souris est libérée)
let modal = false;
function openModal(id) {
  modal = true; for (const k of keys) keys.delete(k);
  document.exitPointerLock?.();
  $(id).style.display = 'grid';
}
function closeModal(id) {
  $(id).style.display = 'none'; modal = false;
  if (playing && !matchMedia('(pointer:coarse)').matches) canvas.requestPointerLock?.()?.catch?.(() => {});
}
for (const b of document.querySelectorAll('[data-close]')) b.addEventListener('click', () => closeModal(b.dataset.close));

function showSouvenir(s) {
  $('sv-t').textContent = s.titre || 'Kỷ niệm';
  $('sv-a').textContent = [s.auteur, s.date && new Date(s.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })].filter(Boolean).join(' · ');
  $('sv-x').textContent = s.texte || '';
  $('sv-m').innerHTML = (s.liens || []).map(mediaHTML).join('');
  $('sv-share').onclick = async () => {   // v19
    const ten = window.hoSo?.lire()?.ten || 'Mình';
    closeModal('sv');
    await CS?.evenement({ type: 'xem_kiniem', titre: `${ten} vừa xem kỉ niệm « ${s.titre || 'Kỷ niệm'} »`, sous: s.auteur ? 'của ' + s.auteur : '', carte: s.texte || '' });
    CS?.ouvrir();
  };
  $('sv-del').onclick = async () => {
    await store.remove(s.id);
    const i = souvenirs.findIndex(o => o.s.id === s.id);
    if (i >= 0) { souvGroup.remove(souvenirs[i].g); souvenirs.splice(i, 1); }
    closeModal('sv'); nearSouv = null;
  };
  openModal('sv');
}
$('sf').addEventListener('submit', async e => {
  e.preventDefault();
  const s = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    titre: $('sf-t').value.trim(), auteur: $('sf-a').value.trim(), texte: $('sf-x').value.trim(),
    liens: $('sf-l').value.split(/\s+/).filter(l => /^https?:\/\//.test(l)),
    couleur: $('sf-c').value, date: new Date().toISOString(),
    ...(lieuSouv || {
    x: Math.round(P.pos[0] + Math.cos(P.yaw * Math.PI / 180) * 40), y: Math.round(P.pos[1] + Math.sin(P.yaw * Math.PI / 180) * 40), z: Math.round(P.pos[2] - EXT[2]) }),
  };
  if (!s.titre && !s.texte && !s.liens.length) return;
  await store.add(s);
  // v19 : chụp ảnh trước khi quả cầu kỉ niệm hiện ra (nó che mất cảnh), rồi mới đặt dấu
  await CS?.evenement({ type: 'kiniem', titre: `${s.auteur || window.hoSo?.lire()?.ten || 'Mình'} để lại một kỉ niệm ở trường 💌`, sous: s.titre || '', carte: s.texte || '' });
  addSouvMarker(s);
  try { localStorage.setItem('lycee-auteur', s.auteur); } catch {}
  $('sf').reset(); $('sf-a').value = s.auteur; closeModal('sfm');
});
try { $('sf-a').value = localStorage.getItem('lycee-auteur') || ''; } catch {}
let lieuSouv = null;   // v24 : chỗ đã bấm giữ (Hammer, mặt đất) ; null = ngay trước mặt
function newSouvenir(lieu = null) { lieuSouv = lieu; openModal('sfm'); setTimeout(() => $('sf-t').focus(), 50); }
for (const id of ['btnPerso', 'btnPerso2']) $(id)?.addEventListener('click', () => { location.href = new URL('personnage.html', location.href).href; });
// menu chính khi đang chơi đá cầu, cờ, bài (anh LE) : nút « ☰ Menu chính » hiện lại thanh dưới
{
  const b = $('btnMenuJeu');
  b.addEventListener('click', e => { e.stopPropagation(); if (document.pointerLockElement) document.exitPointerLock(); document.body.classList.toggle('menuJeu'); });
  for (const id of ['mChinh', 'cot']) $(id).addEventListener('click', e => { if (e.target.closest('button')) document.body.classList.remove('menuJeu'); });
  new MutationObserver(() => { const c = document.body.classList; if (c.contains('menuJeu') && !c.contains('dc') && !c.contains('ct') && !c.contains('baiOn')) c.remove('menuJeu'); })
    .observe(document.body, { attributes: true, attributeFilter: ['class'] });
}
// v22 (anh LE) : nút « Nhìn » = một menu : bằng mắt, sau lưng, kính VR, kính điện thoại (trước đây kính chỉ chọn được ở cửa sổ đầu)
{
  const m = $('vueMenu'), b = $('btnVue');
  const tel = matchMedia('(pointer:coarse)').matches || /Android|iPhone|iPad/.test(navigator.userAgent);
  let xrOk = false;
  navigator.xr?.isSessionSupported?.('immersive-vr').then(ok => { xrOk = !!ok; }).catch(() => {});
  const fermer = () => { m.classList.remove('on'); };
  const ouvrir = () => {
    for (const o of m.querySelectorAll('[data-vue]')) {
      const v = o.dataset.vue;
      o.classList.toggle('on', (v === 'mat' && !AV.vue3) || (v === 'lung' && AV.vue3));
      o.disabled = (v === 'vr' && !xrOk) || (v === 'kinh' && !tel);
      o.querySelector('small').textContent = v === 'vr' ? (xrOk ? 'WebXR, đeo kính rồi bấm nút trên kính để đi' : 'trình duyệt máy này không có WebXR')
        : v === 'kinh' ? (tel ? 'chia đôi màn hình + cảm biến xoay' : 'chỉ dùng trên điện thoại') : o.querySelector('small').textContent;
    }
    if (document.pointerLockElement) document.exitPointerLock();
    const j = DC?.actif || CT?.actif || BAI?.actif;   // v24 : đúng chỗ của menu chính (đang chơi game : dưới nút ☰ ở góc trên phải)
    m.style.left = j ? 'auto' : '12px'; m.style.right = j ? '8px' : 'auto'; m.style.bottom = j ? 'auto' : '68px'; m.style.top = j ? '92px' : 'auto';
    m.classList.add('on');
  };
  b?.addEventListener('click', e => { e.stopPropagation(); if (m.classList.contains('on')) fermer(); else ouvrir(); });
  addEventListener('pointerdown', e => { if (m.classList.contains('on') && !m.contains(e.target) && e.target !== b) fermer(); });
  m.addEventListener('click', e => {
    const o = e.target.closest('[data-vue]'); if (!o || o.disabled) return;
    fermer();
    const v = o.dataset.vue;
    if (v === 'cao') TC.vao();
    else if (v === 'mat') setVue3(false);
    else if (v === 'lung') setVue3(true);
    else if (v === 'vr') startVR().catch(err => { indice('Không vào được kính VR trên máy này.', 3000); console.warn(err); });
    else if (v === 'kinh') startCardboard();
  });
}

let nearSouv = null;
function checkSouv() {
  let best = null, bd = 90;
  for (const o of souvenirs) {
    const d = Math.hypot(P.pos[0] - o.s.x, P.pos[1] - o.s.y), dz = Math.abs(P.pos[2] - EXT[2] - o.s.z);
    if (d < bd && dz < 100) { bd = d; best = o; }
  }
  if (best !== nearSouv) vrShowSouv(best ? best.s : null);
  nearSouv = best;
  $('hint').style.display = best ? 'block' : 'none';
  if (best) $('hint').textContent = `« ${best.s.titre || 'Kỷ niệm'} » : ${laTactile() ? 'bấm giữ quả cầu' : 'bấm E'} để mở`;
}

// ---------- contrôles ----------
let playing = false;
const fxOpen = () => $('cdat').style.display === 'flex' || $('fxp').style.display === 'block' || $('dcp').style.display === 'block' || $('gnp')?.style.display === 'block';   // v21 : bảng Di chuyển cũng vậy ; v23 : bảng Giọng nói
const ov = $('ov'), go = $('go');
vaoRoi = true;
go.disabled = false; go.textContent = window.__ca || (KHU === 'pho' ? 'Vào thành phố' : 'Vào trường'); $('load').style.display = 'none';
go.addEventListener('click', () => {
  if (XS?.attente) { XS.demarrer(); return; }   // v22 : người xem kiểu CS, không vào trường
  if (!window.hoSo.kiemTra()) return;   // v17 : phải ghi tên, lớp, khóa
  ov.style.display = 'none'; ov.classList.remove('pause'); playing = true;
  if (!daVaoTruong) { daVaoTruong = true; if (KHU === 'pho' || Math.hypot(P.pos[0] - startEnt.origin[0], P.pos[1] - startEnt.origin[1]) < 40) respawn(); }
  TR?.vao();
  if (!window.__chi && !matchMedia('(pointer:coarse)').matches) canvas.requestPointerLock?.()?.catch?.(() => {});
});
// Alt : hiện chuột (souris libre pour cliquer sur les boutons et les gens, on marche toujours au clavier) ; Alt encore : nhìn quanh bằng chuột
let chuotLibre = false;
function basculerChuot() {
  if (matchMedia('(pointer:coarse)').matches || !playing || modal || DC?.actif || CT?.actif || BAI?.actif) return;
  if (document.pointerLockElement === canvas) { chuotLibre = true; document.exitPointerLock(); indice('Đã hiện chuột: bấm vào nút hoặc vào người chơi. Bấm Alt lần nữa để nhìn quanh bằng chuột.', 4000); }
  else { chuotLibre = false; canvas.requestPointerLock?.()?.catch?.(() => {}); }
}
addEventListener('keydown', e => { if (e.key === 'Alt' && !e.repeat) { e.preventDefault(); basculerChuot(); } });
addEventListener('keyup', e => { if (e.key === 'Alt') e.preventDefault(); });   // pas de menu du navigateur
canvas.addEventListener('click', () => { if (playing && !window.__chi && !TT?.khoa && !modal && !chuotLibre && document.pointerLockElement !== canvas && !matchMedia('(pointer:coarse)').matches) canvas.requestPointerLock?.()?.catch?.(() => {}); });
document.addEventListener('pointerlockchange', () => {
  if (document.pointerLockElement === canvas && modal) { document.exitPointerLock(); return; }   // khóa chuột đến muộn, sau khi một cửa sổ đã mở
  if (document.pointerLockElement === canvas) chuotLibre = false;
  if (document.pointerLockElement !== canvas && playing && !chuotLibre && !modal && !fxOpen() && !matchMedia('(pointer:coarse)').matches) { playing = false; ov.style.display = 'grid'; ov.classList.add('pause'); go.textContent = 'Tiếp tục'; }
});
addEventListener('mousemove', e => {
  if (vr.on) { vr.yaw -= e.movementX * 0.12; return; }   // souris sans fil en VR : tourner le corps
  if (document.pointerLockElement !== canvas) return;
  P.yaw -= e.movementX * 0.12; P.pitch = Math.max(-89, Math.min(89, P.pitch - e.movementY * 0.12));
});
addEventListener('keydown', e => {
  if (modal || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
  if (TT?.phim(e)) { e.preventDefault(); return; }   // v35
  if (SK?.phim(e)) { e.preventDefault(); return; }   // v30
  const dc = DC?.actif || CT?.actif || BAI?.actif;   // pendant le đá cầu, seules les touches communes restent à la visite : H, M (et ses flèches), Ctrl/Shift + −, L
  if (!dc) keys.add(e.code);
  if (e.code === 'KeyK' && !e.repeat && !dc && (playing || vr.on || ov.style.display !== 'none')) { batDauDaCau(); return; }
  if (e.code === 'KeyC' && !e.repeat && !dc && !P.fly && (playing || ov.style.display !== 'none')) { keys.delete('KeyC'); batDauCoTuong(); return; }
  if (e.code === 'KeyX' && !e.repeat && !dc && !P.fly && (playing || ov.style.display !== 'none')) { keys.delete('KeyX'); batDauBai(); return; }   // v18 : đánh bài
  if (e.code === 'KeyF' && playing && !dc) newSouvenir();
  if (e.code === 'KeyE' && playing && nearSouv && !dc) showSouvenir(nearSouv.s);
  if (vr.menu && /^Arrow/.test(e.code)) {          // menu de réglages dans le casque
    const items = vrMenuItems();
    if (e.code === 'ArrowUp' || e.code === 'ArrowDown') vrMenuSel = (vrMenuSel + (e.code === 'ArrowDown' ? 1 : items.length - 1)) % items.length;
    else items[vrMenuSel].step(e.code === 'ArrowRight' ? 1 : -1);
    showVrMenu(); e.preventDefault(); keys.delete(e.code); return;
  }
  if (e.code === 'KeyM' && !vr.on && !e.repeat && playing && !dc) { basculerMenu(); return; }   // v24 : menu chính
  if (e.code === 'KeyM' && vr.on) { vr.menu = !vr.menu; vr.menu ? showVrMenu() : vrPanel.hide(); }
  if (e.code === 'KeyH' && !e.repeat) { if (vr.cb) stopCardboard(); else if (!vr.on) startCardboard(); }
  const plus = e.key === '+' || e.code === 'NumpadAdd' || e.code === 'Equal', minus = e.key === '-' || e.key === '_' || e.code === 'NumpadSubtract' || e.code === 'Minus' || (e.shiftKey && e.code === 'Digit6');
  if ((plus || minus) && vr.on && (e.ctrlKey || e.shiftKey || keys.has('KeyD'))) {   // dans le casque : Ctrl (ou D) + − = écart des deux images, Maj + − = angle de vue (zoom)
    e.preventDefault(); const d = plus ? 1 : -1;
    if (e.shiftKey && !e.ctrlKey) { setCB('fov', CBS.fov + d * 5, 40, 100); vrInfo('Góc nhìn', `${CBS.fov}°`); }
    else { setCB('sep', CBS.sep + d, 30, 70); vrInfo('Khoảng cách hai hình', `${CBS.sep}% chiều rộng màn hình`); }
    return;
  }
  if (dc) return;
  if ((e.key === '+' || e.key === '=') && !vr.menu) setSpeed(speedMul + 0.25);
  if (e.key === '-' && !vr.menu) { setSpeed(speedMul - 0.25); return; }   // AZERTY : « - » est sur la touche 6
  if (e.code === 'KeyV') { P.fly = !P.fly; P.vel = [0, 0, 0]; }
  if (e.code === 'KeyP') $('coords').style.display = $('coords').style.display === 'block' ? 'none' : 'block';
  if (e.code === 'KeyR') respawn();
  if (keys.has('KeyT') && /^Arrow/.test(e.code)) { e.preventDefault(); return; }
  if (vr.on && e.code === 'ArrowLeft') vr.yaw += 30;
  if (vr.on && e.code === 'ArrowRight') vr.yaw -= 30;
  if (vr.on && e.code === 'Enter') vr.walk = !vr.walk;
  const d = /^Digit([1-9])$/.exec(e.code);
  if (d && points[d[1] - 1]) { const p = points[d[1] - 1]; P.pos = [p.x, p.y, p.z + 40]; P.vel = [0, 0, 0]; P.eyeZ = P.pos[2]; }
  if (/^(Arrow|Space)/.test(e.code)) e.preventDefault();
});
addEventListener('keyup', e => keys.delete(e.code));
addEventListener('blur', () => keys.clear());

// tactile : moitié gauche = déplacement, moitié droite = regard
{
  const act = new Map();
  canvas.addEventListener('pointerdown', e => {
    if (vr.cb) { if (DC?.actif) DC.passe(); else vr.walk = !vr.walk; return; }   // casque téléphone : un appui (bouton du casque) = marcher / s'arrêter (đá cầu : chuyền)
    if (e.pointerType !== 'touch' || DC?.actif || CT?.actif || BAI?.actif) return;
    act.set(e.pointerId, { x: e.clientX, y: e.clientY, left: e.clientX < innerWidth / 2 });
  });
  canvas.addEventListener('pointermove', e => {
    const a = act.get(e.pointerId); if (!a) return;
    if (a.left) { touch.mx = Math.max(-1, Math.min(1, (e.clientX - a.x) / 60)); touch.my = Math.max(-1, Math.min(1, -(e.clientY - a.y) / 60)); }
    else { P.yaw -= (e.clientX - a.x) * 0.25; P.pitch = Math.max(-89, Math.min(89, P.pitch - (e.clientY - a.y) * 0.25)); a.x = e.clientX; a.y = e.clientY; }
  });
  const endT = e => { const a = act.get(e.pointerId); if (a?.left) touch.mx = touch.my = 0; act.delete(e.pointerId); };
  canvas.addEventListener('pointerup', endT); canvas.addEventListener('pointercancel', endT);
  $('tj').addEventListener('click', () => { touch.jump = true; });
}

// ---------- réalité virtuelle (WebXR : Android + casque) ----------
// Panneau de texte flottant : remplace les fenêtres HTML, invisibles dans le casque.
const vrPanel = (() => {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 576;
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(64, 36), new THREE.MeshBasicMaterial({ map: tx, transparent: true, fog: false, toneMapped: false, depthTest: false }));
  mesh.renderOrder = 10; mesh.visible = false; scene.add(mesh);
  function wrap(g, text, x, y, maxW, lh, maxLines) {
    const words = String(text).split(/\s+/); let line = '', n = 0;
    for (const w of words) {
      const t = line ? line + ' ' + w : w;
      if (g.measureText(t).width > maxW && line) { g.fillText(line, x, y); y += lh; line = w; if (++n >= maxLines - 1) { line += ' …'; break; } }
      else line = t;
    }
    if (line) g.fillText(line, x, y);
  }
  return {
    mesh,
    show(title, sub, body, accent = '#f2c94c') {
      const g = c.getContext('2d');
      g.clearRect(0, 0, 1024, 576);
      g.fillStyle = 'rgba(20,16,14,.9)'; g.beginPath(); g.roundRect(0, 0, 1024, 576, 28); g.fill();
      g.fillStyle = accent; g.fillRect(0, 0, 14, 576);
      g.fillStyle = '#fff8ec'; g.font = '800 54px "Be Vietnam Pro", system-ui, sans-serif';
      wrap(g, title, 50, 90, 930, 60, 2);
      g.font = '400 30px "Be Vietnam Pro", system-ui, sans-serif'; g.fillStyle = 'rgba(255,248,236,.7)';
      if (sub) g.fillText(sub, 50, 190);
      g.fillStyle = '#fff8ec'; g.font = '400 40px "Be Vietnam Pro", system-ui, sans-serif';
      wrap(g, body, 50, 250, 930, 50, 6);
      tx.needsUpdate = true;
      // devant le regard, à hauteur des yeux
      camera.getWorldDirection(tmpDir); tmpDir.y = 0; tmpDir.normalize();
      mesh.position.copy(camPos).addScaledVector(tmpDir, 90); mesh.position.y -= 8;
      mesh.lookAt(camPos.x, mesh.position.y, camPos.z);
      mesh.visible = true;
    },
    hide() { mesh.visible = false; },
  };
})();
function vrPanelFollow() {
  // le panneau reste à sa place ; s'il est trop loin derrière, on le cache
  if (vrPanel.mesh.visible && camPos.distanceTo(vrPanel.mesh.position) > 400) vrPanel.hide();
}
function vrShowPoi(p) { if (!vr.on) return; p ? vrPanel.show(p.titre, 'Điểm tham quan', p.texte) : vrPanel.hide(); }
function vrShowSouv(s) {
  if (!vr.on) return;
  if (!s) return vrPanel.hide();
  const n = (s.liens || []).length;
  vrPanel.show(s.titre || 'Kỷ niệm', [s.auteur, n ? `${n} đường dẫn, xem khi bỏ kính ra` : ''].filter(Boolean).join(' · '), s.texte || '', s.couleur || '#e05a8a');
}

async function startVR() {
  const session = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor'] });
  renderer.xr.setReferenceSpaceType('local');
  await renderer.xr.setSession(session);
  vr.on = true; vr.walk = false; vr.yaw = P.yaw - 90; camera.rotation.set(0, 0, 0);
  rig.scale.setScalar(39.37); camera.near = 0.05; camera.far = LOIN_CAM / 39.37; camera.updateProjectionMatrix();
  ov.style.display = 'none';
  if (DC?.actif) DC.debutVR(); else playing = true;
  // bouton du casque (ou appui sur l'écran) : marcher / s'arrêter ; en đá cầu : chuyền
  session.addEventListener('select', () => { if (DC?.actif) DC.passe(); else vr.walk = !vr.walk; });
  session.addEventListener('end', () => {
    vr.on = false; vr.walk = false; vr.menu = false; vrPanel.hide();
    if (DC?.actif) { DC.finVR(); camera.near = 0.05; camera.far = LOIN_CAM / UNITE; }
    else { rig.scale.setScalar(1); camera.near = GAN_CAM; camera.far = LOIN_CAM; }
    camera.updateProjectionMatrix();
    P.pitch = 0;
  });
}
{
  const b = $('btnVR');
  navigator.xr?.isSessionSupported?.('immersive-vr').then(ok => {
    if (!ok) return;
    b.style.display = ''; $('vrhelp').style.display = '';
    b.addEventListener('click', () => startVR().catch(e => { b.textContent = 'VR không dùng được'; console.warn(e); }));
  }).catch(() => {});
}

// ---------- casque téléphone sans WebXR : écran partagé + gyroscope ----------
const cb = { q: new THREE.Quaternion(), got: false, orient: 0 };
{
  const eul = new THREE.Euler(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(-Math.sqrt(0.5), 0, 0, Math.sqrt(0.5)), zee = new THREE.Vector3(0, 0, 1);
  addEventListener('deviceorientation', e => {
    if (e.alpha == null) return;
    const d = Math.PI / 180;
    eul.set(e.beta * d, e.alpha * d, -e.gamma * d, 'YXZ');
    cb.q.setFromEuler(eul).multiply(q1).multiply(q0.setFromAxisAngle(zee, -cb.orient * d));
    cb.got = true;
  });
  const upd = () => { cb.orient = screen.orientation?.angle ?? window.orientation ?? 0; };
  addEventListener('orientationchange', upd); screen.orientation?.addEventListener?.('change', upd); upd();
}
function yawOf(q) { const v = new THREE.Vector3(0, 0, -1).applyQuaternion(q); return Math.atan2(-v.x, -v.z) * 180 / Math.PI; }
async function startCardboard() {
  try { await document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }); } catch {}
  try { await screen.orientation?.lock?.('landscape'); } catch {}
  try { if (typeof DeviceOrientationEvent?.requestPermission === 'function') await DeviceOrientationEvent.requestPermission(); } catch {}
  const y0 = P.yaw;
  vr.on = true; vr.cb = true; vr.walk = false;
  document.body.classList.add('cb');
  ov.style.display = 'none';
  if (DC?.actif) DC.debutVR(); else playing = true;
  setTimeout(() => { vr.yaw = y0 - 90 - (cb.got ? yawOf(cb.q) : 0); if (DC?.actif) DC.recaler(); if (!cb.got) { alert('Điện thoại không có cảm biến xoay (gyroscope): không dùng được kính.'); stopCardboard(); } }, 600);
  vr.yaw = y0 - 90 - (cb.got ? yawOf(cb.q) : 0);
}
function stopCardboard() {
  if (!vr.cb) return;
  vr.on = false; vr.cb = false; vr.walk = false; vr.menu = false; vrPanel.hide(); P.pitch = 0;
  document.body.classList.remove('cb', 'cbmenu');
  renderer.setScissorTest(false); renderer.setViewport(0, 0, innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight; camera.fov = FX.fov; camera.updateProjectionMatrix();
  if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  if (DC?.actif) { DC.finVR(); return; }   // đá cầu : la partie continue à l'écran normal
  playing = false; ov.style.display = 'grid'; go.textContent = 'Tiếp tục';
}
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) stopCardboard(); });
addEventListener('keydown', e => { if (vr.cb && e.code === 'Escape') stopCardboard(); });
{
  const b = $('btnCB');
  if (matchMedia('(pointer:coarse)').matches || /Android|iPhone|iPad/.test(navigator.userAgent)) { b.style.display = ''; $('cbhelp').style.display = ''; }
  b.addEventListener('click', () => startCardboard());
}
const eyeL = new THREE.Vector3(), eyeR = new THREE.Vector3();
// réglages du casque téléphone : écart des deux images (% de la largeur de l'écran), taille des images, angle de vue
// valeurs par défaut choisies par LE ; l'angle du casque est séparé de celui de l'écran normal (FX.fov)
const CBS = { sep: 44, size: 100, fov: 65 };
try { Object.assign(CBS, JSON.parse(localStorage.getItem('lycee-casque') || '{}')); } catch {}
function setCB(k, v, lo, hi) { CBS[k] = Math.round(Math.min(hi, Math.max(lo, v))); try { localStorage.setItem('lycee-casque', JSON.stringify(CBS)); } catch {} }
function setFov(v) { FX.fov = Math.round(Math.min(100, Math.max(40, v))); const i = $('fx-fov'); if (i) { i.value = FX.fov; i.dispatchEvent(new Event('input')); } else applyFX(); }
function vrInfo(title, body) { if (vr.menu) showVrMenu(); else vrPanel.show(title, 'Ctrl + − : khoảng cách hai hình · Shift + − : góc nhìn · M : cài đặt', body, '#7fb3ff'); }
function renderStereo() {
  const w = innerWidth, h = innerHeight, half = Math.floor(w / 2);
  const vw = Math.round(half * CBS.size / 100), vh = Math.round(h * CBS.size / 100), y0 = Math.round((h - vh) / 2);
  camera.aspect = vw / vh; camera.fov = CBS.fov; camera.updateProjectionMatrix();
  const base = camera.position.clone();
  const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
  renderer.setScissorTest(true);
  if (CBS.size < 100 || CBS.sep !== 50) { renderer.setViewport(0, 0, w, h); renderer.setScissor(0, 0, w, h); renderer.setClearColor(0x000000, 1); renderer.clear(); }   // viền đen
  for (const [i, s] of [[0, -1], [1, 1]]) {
    // centre de l'image de chaque œil à l'écart réglé (sous la lentille) ; l'image est découpée à sa moitié d'écran
    const cx = w / 2 + s * w * CBS.sep / 200, x0 = Math.round(cx - vw / 2);
    const sx = Math.max(x0, i * half), sx1 = Math.min(x0 + vw, i * half + half);
    camera.position.copy(base).addScaledVector(right, s * 1.3 / rig.scale.x);   // demi-écart des yeux ≈ 3,2 cm (rig agrandi en đá cầu : repère en mètres)
    camera.updateMatrixWorld(true);
    renderer.setViewport(x0, y0, vw, vh); renderer.setScissor(sx, y0, Math.max(0, sx1 - sx), vh);
    renderer.render(scene, camera);
    for (const y of [SK?.yt, window.__nhac?.troi]) y?.imageMat(i, { left: x0, top: h - y0 - vh, width: vw, height: vh }, { left: sx, top: h - y0 - vh, width: Math.max(0, sx1 - sx), height: vh }, document.body.classList.contains('cbmenu'));   // v30 : YouTube trên phông và trên trời, mỗi mắt một trình phát
  }
  camera.position.copy(base); renderer.setScissorTest(false);   // camera.fov reste celui du casque (khán giả, loa) ; stopCardboard remet FX.fov
}

// ---------- réglages : vitesse de marche, heure ----------
function setSpeed(v) {
  speedMul = Math.round(Math.min(4, Math.max(0.25, v)) * 4) / 4;
  $('speed').value = speedMul; $('speedLbl').textContent = '×' + speedMul.toString().replace('.', ',');
  try { localStorage.setItem('lycee-vitesse2', speedMul); } catch {}
  if (!vr.on) { const h = $('hint'); h.textContent = 'Tốc độ đi bộ ×' + speedMul.toString().replace('.', ','); h.style.display = 'block'; clearTimeout(setSpeed.t); setSpeed.t = setTimeout(() => { h.style.display = 'none'; }, 1200); }
}
function setHourUI(h) {
  h = Math.min(20, Math.max(5, h)); $('hour').value = h; setHour(h);
  try { localStorage.setItem('lycee-heure', h); } catch {}
}
const VR_MENU = [
  { lbl: () => `Tốc độ ×${speedMul.toString().replace('.', ',')}`, step: d => setSpeed(speedMul + d * 0.25) },
  { lbl: () => `Khoảng cách hai hình ${CBS.sep}%`, step: d => setCB('sep', CBS.sep + d, 30, 70) },
  { lbl: () => `Cỡ hình ${CBS.size}%`, step: d => setCB('size', CBS.size + d * 5, 50, 100), cb: true },
  { lbl: () => `Góc nhìn ${CBS.fov}°`, step: d => setCB('fov', CBS.fov + d * 5, 40, 100) },
];
let vrMenuSel = 0;
function vrMenuItems() { return VR_MENU.filter(m => !m.cb || vr.cb); }
function showVrMenu() {
  const items = vrMenuItems(); if (vrMenuSel >= items.length) vrMenuSel = 0;
  vrPanel.show('Cài đặt', 'M : đóng · ↑ ↓ : chọn · ← → : thay đổi', items.map((m, i) => (i === vrMenuSel ? '▶ ' : '◦ ') + m.lbl()).join('     '), '#7fb3ff');
}
$('speed').addEventListener('input', e => setSpeed(+e.target.value));
// ---------- v21 : bảng « Di chuyển » (tốc độ đi bộ + đi bằng nghiêng điện thoại) ----------
// Nghiêng : lấy hướng « lên » của thế giới trong hệ của màn hình (cb.q, cảm biến deviceorientation, đã tính cả
// màn hình dọc / ngang), đổi ra hai góc : ngả trước / sau (quanh trục ngang của màn hình) và nghiêng trái / phải.
// So với « vị trí đứng yên » người chơi đã lấy : lệch dưới VUNG độ thì không đi ; càng lệch càng nhanh.
const NG = { on: false, f: 1, q: 1, ref: null, tf: 0, quay: 0, goc: null };
try { Object.assign(NG, JSON.parse(localStorage.getItem('lycee-nghieng') || '{}'), { tf: 0, quay: 0, goc: null }); } catch {}
const NG_VUNG = 4, NG_TIEN = 18, NG_QUAY = 22, NG_QUAY_MAX = 110;   // độ ; tiến hết cỡ ở 4 + 18 độ (độ nhạy ×1), quay tối đa 110 °/s
const ngLuu = () => { try { localStorage.setItem('lycee-nghieng', JSON.stringify({ on: NG.on, f: NG.f, q: NG.q, ref: NG.ref })); } catch {} };
const _ngUp = new THREE.Vector3(), _ngQ = new THREE.Quaternion();
function ngDoc() {
  if (!cb.got) return null;
  _ngUp.set(0, 1, 0).applyQuaternion(_ngQ.copy(cb.q).invert());   // x : phải màn hình, y : trên màn hình, z : từ màn hình ra phía mắt
  const d = 180 / Math.PI;
  return [Math.atan2(_ngUp.z, _ngUp.y) * d, Math.atan2(-_ngUp.x, Math.hypot(_ngUp.y, _ngUp.z)) * d];   // [ngả về trước +, nghiêng phải +]
}
const ngVong = a => ((a + 540) % 360) - 180;
const ngTyLe = (d, du) => Math.sign(d) * Math.min(1, Math.max(0, Math.abs(d) - NG_VUNG) / du);
function nghieng(dt) {
  NG.tf = 0; NG.quay = 0;
  if (!NG.on || vr.on || vr.cb) return;
  NG.goc = ngDoc(); if (!NG.goc || !NG.ref) return;
  const truoc = ngVong(NG.goc[0] - NG.ref[0]), phai = ngVong(NG.goc[1] - NG.ref[1]);
  NG.tf = ngTyLe(truoc, NG_TIEN / NG.f);
  NG.quay = ngTyLe(phai, NG_QUAY / NG.q);
  P.yaw -= NG.quay * NG_QUAY_MAX * dt;   // nghiêng phải = quay phải
}
function ngLayGoc(tre = 0) {
  const lay = () => {
    const g = ngDoc();
    if (!g) { indice('Không đọc được cảm biến nghiêng của máy này.', 3000); return; }
    NG.ref = g; ngLuu(); indice('Đã lấy vị trí đứng yên. Nghiêng về trước để đi.', 2500);
  };
  if (tre) { indice('Giữ yên điện thoại ở tư thế đứng im…', tre + 300); setTimeout(lay, tre); } else lay();
}
async function ngXinQuyen() {   // iPhone : phải xin phép đọc cảm biến (sau một lần bấm)
  try { if (typeof DeviceOrientationEvent?.requestPermission === 'function') return (await DeviceOrientationEvent.requestPermission()) === 'granted'; } catch { return false; }
  return true;
}
let ngT = 0;
function ngEtat() {
  if ($('dcp').style.display !== 'block' || (performance.now() - ngT) < 150) return; ngT = performance.now();
  const e = $('ng-etat'); let t;
  if (!NG.on) t = 'Chưa bật.';
  else if (!cb.got) t = 'Chưa đọc được cảm biến nghiêng (máy tính, hoặc trình duyệt chưa cho phép).';
  else if (!NG.ref) t = 'Bấm « 📍 Lấy vị trí đứng yên ».';
  else {
    const g = NG.goc || ngDoc(), tr = ngVong(g[0] - NG.ref[0]), ph = ngVong(g[1] - NG.ref[1]);
    const f = ngTyLe(tr, NG_TIEN / NG.f), q = ngTyLe(ph, NG_QUAY / NG.q), pc = x => Math.round(Math.abs(x) * 100) + ' %';
    t = `Ngả ${tr >= 0 ? 'trước' : 'sau'} ${Math.abs(tr).toFixed(0)}° → ${f > 0 ? 'tiến ' + pc(f) : f < 0 ? 'lùi ' + pc(f) : 'đứng im'} · nghiêng ${ph >= 0 ? 'phải' : 'trái'} ${Math.abs(ph).toFixed(0)}° → ${q ? 'quay ' + (q > 0 ? 'phải ' : 'trái ') + pc(q) : 'không quay'}`;
  }
  e.textContent = t;
}
{
  const box = $('dcp');
  const hien = () => { $('ngv-f').textContent = '×' + (+NG.f).toFixed(2).replace(/0$/, '').replace('.', ','); $('ngv-q').textContent = '×' + (+NG.q).toFixed(2).replace(/0$/, '').replace('.', ','); };
  $('ng-on').checked = !!NG.on; $('ng-f').value = NG.f; $('ng-q').value = NG.q; hien();
  $('ng-on').addEventListener('change', async e => {
    NG.on = e.target.checked;
    if (NG.on) { if (!await ngXinQuyen()) { indice('Trình duyệt không cho đọc cảm biến nghiêng.', 3000); } ngLayGoc(800); }
    ngLuu();
  });
  $('ng-goc').addEventListener('click', async () => { await ngXinQuyen(); ngLayGoc(600); });
  for (const k of ['f', 'q']) $('ng-' + k).addEventListener('input', e => { NG[k] = +e.target.value; hien(); ngLuu(); });
  $('ng-reset').addEventListener('click', () => { NG.f = NG.q = 1; $('ng-f').value = $('ng-q').value = 1; setSpeed(1); hien(); ngLuu(); });
  const toggle = () => {
    const open = box.style.display !== 'block'; box.style.display = open ? 'block' : 'none';
    if (XS?.actif) return;   // v22 : người xem chỉnh đồ họa, không bắt đầu chơi
    if (open) { $('fxp').style.display = 'none'; if (document.pointerLockElement) document.exitPointerLock(); if (!vr.on && !DC?.actif) { ov.style.display = 'none'; playing = true; } ngT = 0; ngEtat(); }
    if (!open && playing && !DC?.actif && !matchMedia('(pointer:coarse)').matches) canvas.requestPointerLock?.()?.catch?.(() => {});
  };
  $('btnDc').addEventListener('click', toggle); $('dc-close').addEventListener('click', toggle);
  $('btnFx').addEventListener('click', () => { box.style.display = 'none'; });
  // vào trường với chế độ nghiêng đang bật : lấy lại vị trí đứng yên lúc bắt đầu
  go.addEventListener('click', () => { if (NG.on && matchMedia('(pointer:coarse)').matches) ngXinQuyen().then(() => ngLayGoc(1200)); });
}

$('speed').addEventListener('change', () => $('speed').blur());
setSpeed(speedMul); $('hint').style.display = 'none';
// T maintenu + flèches : l'heure défile en continu
addEventListener('frame', () => {
  if (!keys.has('KeyT')) return;
  const d = (keys.has('ArrowRight') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('ArrowDown') ? 1 : 0);
  if (d) setHourUI(hour + d * 1.5 * frameDt);   // 1 h 30 par seconde
});

// panneau Réglages : lumière directe / indirecte, luminosité, contraste, saturation
function applyFX() {
  POST.uCon.value = FX.contrast; POST.uSat.value = FX.sat;
  if (!vr.on) { camera.fov = FX.fov; camera.updateProjectionMatrix(); }
  if (typeof LM !== 'undefined') { LM.kD.value = FX.direct; LM.kI.value = FX.indirect; }
  globalThis.__fxPho?.set(FX.direct, FX.indirect, FX.bright);   // thành phố : cùng ba thanh (bong_pho.js)
  setHour(hour);
  try { localStorage.setItem('lycee-fx', JSON.stringify(FX)); } catch {}
}
{
  const box = $('fxp');
  for (const k of Object.keys(FX_DEF)) {
    const inp = $('fx-' + k), lbl = $('fxv-' + k);
    const show = () => { lbl.textContent = k === 'fov' ? Math.round(FX[k]) + '°' : Math.round(FX[k] * 100) + ' %'; };
    inp.value = FX[k]; show();
    inp.addEventListener('input', () => { FX[k] = +inp.value; show(); applyFX(); });
    inp.addEventListener('change', () => inp.blur());
  }
  $('fx-reset').addEventListener('click', () => { Object.assign(FX, FX_DEF); for (const k in FX_DEF) { $('fx-' + k).value = FX[k]; $('fx-' + k).dispatchEvent(new Event('input')); } });
  // le jeu reste affiché normalement pendant les réglages (pas de fenêtre de pause) ; on récupère la souris en fermant
  const toggle = () => {
    const open = box.style.display !== 'block'; box.style.display = open ? 'block' : 'none';
    if (open) { if (document.pointerLockElement) document.exitPointerLock(); if (!vr.on && !DC?.actif) { ov.style.display = 'none'; playing = true; } }   // même depuis la pause : on cache la fenêtre centrale
    if (!open && playing && !DC?.actif && !matchMedia('(pointer:coarse)').matches) canvas.requestPointerLock?.()?.catch?.(() => {});
  };
  $('btnFx').addEventListener('click', toggle); $('fx-close').addEventListener('click', toggle);
  addEventListener('keydown', e => { if (e.code === 'KeyL' && !/^(INPUT|TEXTAREA)$/.test(e.target.tagName) && !modal && !vr.on) toggle(); });
}
applyFX();
// v13 : réglages « Hiệu năng » (độ phân giải, tầm nhìn, phản chiếu hồ, cỏ nhỏ, bóng, bỏ vật bị che)
function applyPerf() {
  globalThis.__matNet = PERF.matNet !== false; globalThis.__mat2k = !!PERF.mat2k;
  const pr = Math.min(devicePixelRatio, 2) * PERF.res;
  if (Math.abs(renderer.getPixelRatio() - pr) > 1e-3) { renderer.setPixelRatio(pr); tailleJeu(); }
  if (DC?.actif || CT?.actif || BAI?.actif) renderer.shadowMap.enabled = PERF.bong;
  try { localStorage.setItem('lycee-hieunang', JSON.stringify(PERF)); } catch {}
}
{
  const R = (id, k, fmt) => { const inp = $(id), out = $(id + 'v'); inp.value = PERF[k]; const sh = () => { out.textContent = fmt(PERF[k]); }; sh();
    inp.addEventListener('input', () => { PERF[k] = +inp.value; sh(); applyPerf(); }); inp.addEventListener('change', () => inp.blur()); };
  R('hn-res', 'res', v => Math.round(v * 100) + ' %');
  R('hn-xa', 'xa', v => Math.round(v * 0.0254) + ' m');
  R('hn-lod', 'lod', v => Math.round(v) + ' m');
  R('hn-xacua', 'xacua', v => Math.round(v) + ' m');
  R('hn-nhaXa', 'nhaXa', v => Math.round(v) + ' m');
  const st = $('cd-troi'); st.value = troiChon;
  st.addEventListener('change', () => { datTroi(st.value); setHour(hour); if (TOI.k > 0) troiToi(TOI.show); try { localStorage.setItem('lycee-troi', st.value); } catch {} st.blur(); });
  const bu = $('cd-buoi'), gt = $('cd-gio'), doiBuoi = () => { TOI.dem = bu.value === 'toi'; $('cd-gioL').hidden = !TOI.dem; const p = Math.round(gt.value * 60); $('cd-giov').textContent = Math.floor(p / 60) + ':' + String(p % 60).padStart(2, '0'); datGio(TOI.dem, +gt.value); troiToi(TOI.show); };
  try { gt.value = new URLSearchParams(location.search).get('gio') || localStorage.getItem('lycee-gio-toi') || 19.5; } catch {} gt.addEventListener('input', () => { doiBuoi(); try { localStorage.setItem('lycee-gio-toi', gt.value); } catch {} }); try { bu.value = new URLSearchParams(location.search).get('buoi') || localStorage.getItem('lycee-buoi') || 'ngay'; } catch {} if (!bu.value) bu.value = 'ngay'; if (bu.value === 'toi') doiBuoi();
  bu.addEventListener('change', () => { doiBuoi(); try { localStorage.setItem('lycee-buoi', bu.value); } catch {} bu.blur(); });
  const sel = $('hn-refl'); sel.value = PERF.refl; sel.addEventListener('change', () => { PERF.refl = sel.value; applyPerf(); sel.blur(); });
  for (const k of ['herbe', 'cay', 'bong', 'vis', 'nan', 'kinh', 'anh', 'cotXa', 'nha1', 'lc1', 'che', 'dayAnh', 'matNet', 'mat2k', 'nuong', 'suong', 'tia', 'loa']) { const c = $('hn-' + k); c.checked = PERF[k]; c.addEventListener('change', () => { PERF[k] = c.checked; applyPerf(); c.blur(); }); }
  $('hn-reset').addEventListener('click', () => { Object.assign(PERF, PERF_DEF); for (const k of ['res', 'xa', 'lod', 'xacua', 'nhaXa']) { $('hn-' + k).value = PERF[k]; $('hn-' + k).dispatchEvent(new Event('input')); }
    $('hn-refl').value = PERF.refl; for (const k of ['herbe', 'cay', 'bong', 'vis', 'nan', 'kinh', 'anh', 'cotXa', 'nha1', 'lc1', 'che', 'dayAnh', 'matNet', 'mat2k', 'nuong', 'suong', 'tia', 'loa']) $('hn-' + k).checked = PERF[k]; applyPerf(); });
}
applyPerf();
// v24 (anh LE) : menu tối giản. ☰ (hoặc phím M) mở menu ; ⚙️ Cài đặt gom nhân vật, di chuyển, giọng nói, đồ họa, chia sẻ màn hình
const laTactile = () => matchMedia('(pointer:coarse)').matches;
function libererSouris() { if (document.pointerLockElement) { chuotLibre = true; document.exitPointerLock(); } }   // không hiện cửa sổ tạm dừng
function reprendreSouris() { chuotLibre = false; if (!window.__chi && playing && !modal && !fxOpen() && !laTactile()) canvas.requestPointerLock?.()?.catch?.(() => {}); }
let menuClavier = false;   // mở bằng phím M : đóng lại thì chuột về nhìn quanh như trước
function basculerMenu(clavier = true) {
  const on = document.body.classList.toggle('menuMo');
  if (on) { menuClavier = clavier && !!document.pointerLockElement; libererSouris(); }
  else if (menuClavier) { menuClavier = false; reprendreSouris(); }
}
const fermerMenu = () => document.body.classList.remove('menuMo');
$('btnShow').addEventListener('click', () => { basculerMenu(false); $('btnShow').blur(); });
$('mChinh').addEventListener('click', e => { if (e.target.closest('button')) { fermerMenu(); menuClavier = false; } });
addEventListener('pointerdown', e => {   // bấm ra ngoài : đóng menu
  if (!document.body.classList.contains('menuMo') || e.target.closest?.('#mChinh,#btnShow')) return;
  fermerMenu(); if (menuClavier && e.target === canvas) chuotLibre = false;   // cú click trên khung game khóa lại chuột
  menuClavier = false;
}, true);
{
  const box = $('cdat'), autres = ['fxp', 'dcp', 'gnp'];
  const fermer = () => { box.style.display = 'none'; };
  const ouvrir = () => {
    for (const id of autres) $(id).style.display = 'none';
    box.style.display = 'flex';
    if (document.pointerLockElement) document.exitPointerLock();
    if (!vr.on && !DC?.actif && !CT?.actif && !BAI?.actif) { ov.style.display = 'none'; playing = true; }
  };
  $('btnCd').addEventListener('click', ouvrir);
  $('cd-close').addEventListener('click', () => { fermer(); if (!DC?.actif && !CT?.actif && !BAI?.actif) reprendreSouris(); });
  box.addEventListener('click', e => { if (e.target.closest('button')) fermer(); });
  for (const b of document.querySelectorAll('.veCd')) b.addEventListener('click', ouvrir);
}
// toàn màn hình : biểu tượng góc dưới phải, đối xứng với ☰
{
  const fs = $('btnFs');
  if (!document.documentElement.requestFullscreen) fs.style.display = 'none';
  fs.addEventListener('click', () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}); fs.blur(); });
  document.addEventListener('fullscreenchange', () => {
    const on = !!document.fullscreenElement;
    $('fsHinh').setAttribute('d', on ? 'M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5' : 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5');
    fs.title = on ? 'Thoát toàn màn hình' : 'Toàn màn hình'; fs.setAttribute('aria-label', fs.title);
  });
}

// heure du jour
{
  let h0 = 10; try { h0 = +(localStorage.getItem('lycee-heure') || 10); } catch {}
  if (FIXED_H !== null) { h0 = FIXED_H; $('hour').disabled = true; }
  $('hour').value = h0; setHour(h0);
  $('hour').addEventListener('input', e => { setHour(+e.target.value); try { localStorage.setItem('lycee-heure', e.target.value); } catch {} });
  $('hour').addEventListener('change', () => $('hour').blur());
}

// ---------- boucle ----------
// position de départ sûre : si on démarre dans un mur, on remonte
for (let i = 0; i < 20 && trace(P.pos, P.pos).start; i++) P.pos[2] += 16;
const frameEv = new Event('frame');
let last = performance.now(), frameDt = 0;
const tmpDir = new THREE.Vector3();
// ---------- v7 : personnage du joueur (créé dans personnage.html), visible en vue à la 3e personne ----------
const AV = { lib: null, p: null, vue3: false, dist: 0, cible: 110 };
const UNITE = 1 / 0.0254;   // mètres → unités Hammer
try { AV.vue3 = localStorage.getItem('lycee-vue3') === '1'; } catch {}
chargerBiblio('../v9/perso/', null, '../v15/perso/', '../v15/perso/')   /* v33 : đi, chạy, nhảy có sẵn của Tripo */.then(lib => { AV.lib = lib; refaireAvatar(); CT?.restaurer(lib); MU?.refaire(); TB?.refaire(); BAI?.refaire(); }).catch(e => console.warn('personnage :', e));
function refaireAvatar() {
  if (!AV.lib) return;
  if (AV.p) { scene.remove(AV.p.objet); AV.p.libere(); }
  AV.cfg = lireConfig();
  AV.p = construire(AV.lib, AV.cfg, { unite: UNITE });
  AV.p.objet.visible = false; AV.p.objet.userData.perso = true; scene.add(AV.p.objet);
}
addEventListener('storage', e => { if (e.key === 'lycee-perso') refaireAvatar(); });
// ---------- bóng nhân vật khi đi dạo và khi đánh bài (anh LE, 21/12) ----------
// Le sol de la map est éclairé d'avance (pas d'ombres en temps réel) : chaque personnage proche reçoit un disque
// « ShadowMaterial » sous ses pieds, qui ne montre que l'ombre ; le soleil de la visite est cadré autour de la caméra.
// Đá cầu et cờ cadrent eux-mêmes le soleil (DC.soleil, CT.soleil) ; le bài n'en avait pas : on le cadre ici sur la table.
const OMBRE = { disques: [], geo: new THREE.CircleGeometry(5 * UNITE, 48), mat: new THREE.ShadowMaterial({ opacity: 0.38, depthWrite: false }) };
OMBRE.mat.polygonOffset = true; OMBRE.mat.polygonOffsetFactor = -2; OMBRE.mat.polygonOffsetUnits = -2;
function disqueOmbre(i) {
  let d = OMBRE.disques[i];
  if (!d) { d = new THREE.Mesh(OMBRE.geo, OMBRE.mat); d.rotation.x = -Math.PI / 2; d.receiveShadow = true; d.renderOrder = 1; scene.add(d); OMBRE.disques[i] = d; }
  return d;
}
function ombresPromenade() {
  let n = 0;
  const marche = playing && !vr.on && !vr.cb && !DC?.actif && !CT?.actif && !BAI?.actif && PERF.bong;
  if (marche) {
    for (const o of scene.children) {
      if (!o.userData.perso || !o.visible || o.position.distanceTo(camPos) > 25 * UNITE) continue;
      if (!o.userData.ombreOk) { o.traverse(m => { if (m.isMesh) m.castShadow = true; }); o.userData.ombreOk = true; }
      const d = disqueOmbre(n++); d.position.set(o.position.x, o.position.y + 0.3, o.position.z); d.visible = true;
    }
  }
  for (let i = n; i < OMBRE.disques.length; i++) OMBRE.disques[i].visible = false;
  if (marche) {
    // on garde shadowMap allumé pendant toute la promenade (l'éteindre / rallumer recompile les matériaux)
    if (!renderer.shadowMap.enabled) renderer.shadowMap.enabled = true;
    sun.castShadow = true;   // toujours allumé en promenade : le basculer recompilerait les matériaux (à-coup)
    const R = 25 * UNITE; Object.assign(sun.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 10, far: 8000 }); sun.shadow.camera.updateProjectionMatrix();
  } else if (BAI?.actif) {
    renderer.shadowMap.enabled = PERF.bong; sun.castShadow = PERF.bong;
    sun.target.position.copy(rig.position); sun.position.copy(rig.position).add(H2T(sunDir[0], sunDir[1], Math.max(0.05, sunDir[2])).normalize().multiplyScalar(4000));
    const R = 2.5 * UNITE; Object.assign(sun.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 10, far: 8000 }); sun.shadow.camera.updateProjectionMatrix();
  } else if (playing && !DC?.actif && !CT?.actif && !PERF.bong) { sun.castShadow = false; }
}
queueMicrotask(() => setVue3(AV.vue3));   // personnage modifié dans un autre onglet
function setVue3(v) { AV.vue3 = v; try { localStorage.setItem('lycee-vue3', v ? '1' : '0'); } catch {} const b = $('btnVue'); if (b) b.textContent = v ? '👁 Nhìn: sau lưng' : '👁 Nhìn: bằng mắt'; }
function majAvatar(dt) {
  const p = AV.p; if (!p) return;
  const on = !!(AV.vue3 || SK?.may) && !SK?.giauToi && !TT?.giauToi && !vr.on && !vr.cb && !P.fly && !DC?.actif && !CT?.actif && !BAI?.actif;
  p.objet.visible = on && AV.dist > 28;
  if (!on) return;
  p.objet.position.copy(H2T(P.pos[0], P.pos[1], P.eyeZ - EXT[2]));
  p.objet.rotation.y = P.yaw * Math.PI / 180;
  const h = (AV.cfg.taille || 1.65) * UNITE, v = Math.hypot(P.vel[0], P.vel[1]) / h;
  // v15 : chạy (Shift), nhảy / rơi (trên không, vận tốc đứng) — xem perso.js
  const dep = p.maj(dt, v, { chay: keys.has('ShiftLeft') || keys.has('ShiftRight'), bay: !P.ground, vz: P.vel[2] / h, g: GRAV / h });
  // v33 : động tác có di chuyển (chào đi tới, bơi, nhảy múa…) : chính người chơi đi theo, có va chạm tường
  if (dep && P.ground && (dep.x || dep.z)) { const tr = trace(P.pos, [P.pos[0] + dep.x, P.pos[1] - dep.z, P.pos[2]]); P.pos = tr.end; }
}
const _dir = new THREE.Vector3();
// caméra derrière le personnage, rapprochée si un mur est entre les deux
function camera3(dt) {
  camera.updateMatrixWorld(true); camera.getWorldDirection(_dir);
  const s = [P.pos[0], P.pos[1], P.eyeZ + EYE - 4];
  const want = Math.min(AV.cible, 200), back = [-_dir.x * want, _dir.z * want, -_dir.y * want + 8];
  const t = trace(s, [s[0] + back[0], s[1] + back[1], s[2] + back[2]], [3, 3, 3]);
  const d = t.start ? 0 : Math.max(0, t.frac * want - 6);
  AV.dist = d < AV.dist ? d : AV.dist + (d - AV.dist) * Math.min(1, dt * 6);
  const k = AV.dist / want;
  camera.position.set(back[0] * k, back[2] * k - 4, -back[1] * k);
}
addEventListener('keydown', e => {
  if (e.code !== 'KeyB' || e.repeat || modal || DC?.actif || CT?.actif || BAI?.actif || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
  setVue3(!AV.vue3);
});
addEventListener('wheel', e => { if (AV.vue3 && playing && !modal) AV.cible = Math.min(200, Math.max(50, AV.cible * (e.deltaY > 0 ? 1.1 : 1 / 1.1))); }, { passive: true });

// ---------- v9 : đá cầu n'importe où dans la map ----------
const versHammer = v => [v.x, -v.z, v.y];
const FOG0 = { near: scene.fog.near, far: scene.fog.far };
DC = initDaCau({
  scene, camera, rig, renderer, vr, FX, CBS, UNITE, cb, sun, trace, versHammer,
  setFov, setCB, startCardboard, startVR,
  evenement: o => CS?.evenement(o),
  xrOk: (navigator.xr?.isSessionSupported?.('immersive-vr') || Promise.resolve(false)).catch(() => false),
  sunVec: () => H2T(sunDir[0], sunDir[1], Math.max(0.05, sunDir[2])).normalize(),
  retour(p, yaw) { retourVisite(p, yaw); },
});
function retourVisite(p, yaw) {   // fin de partie : on reprend la visite là où est mon personnage
    P.pos = [p.x, -p.z, p.y + EXT[2] + 2]; P.vel = [0, 0, 0]; P.yaw = yaw * 180 / Math.PI; P.pitch = 0; P.fly = false;
    for (let i = 0; i < 20 && trace(P.pos, P.pos).start; i++) P.pos[2] += 16;
    P.eyeZ = P.pos[2];
    rig.scale.setScalar(1); camera.near = GAN_CAM; camera.far = LOIN_CAM; camera.fov = FX.fov; camera.updateProjectionMatrix();
    scene.fog.near = FOG0.near; scene.fog.far = FOG0.far;
    sun.castShadow = false; renderer.shadowMap.enabled = false;
    if (!vr.on) { playing = true; if (!matchMedia('(pointer:coarse)').matches) canvas.requestPointerLock?.()?.catch?.(() => {}); }
}
function batDauDaCau() {
  if (!AV.lib) { const h = $('hint'); h.textContent = 'Đang tải nhân vật, chờ một chút…'; h.style.display = 'block'; setTimeout(() => { h.style.display = 'none'; }, 1500); return; }
  // centre du sân = mes pieds, posés sur le sol
  const t = trace(P.pos, [P.pos[0], P.pos[1], P.pos[2] - 300]);
  const centre = H2T(P.pos[0], P.pos[1], t.end[2] - EXT[2]);
  prepDaCau();
  DC.entrer(centre, P.yaw * Math.PI / 180, AV.lib);
}
// v12 : đá cầu en ligne (o : voir dacau.js entrerEnLigne)
function batDauDaCauEnLigne(o) {
  if (!AV.lib) return false;
  if (CT?.actif) CT.sortir();
  if (DC.actif) DC.sortir();
  prepDaCau();
  DC.entrerEnLigne(o, AV.lib);
  return true;
}
function prepDaCau() {
  SK?.tat();
  GIU.dong(false); fermerMenu(); $('cdat').style.display = 'none';
  playing = false; P.fly = false; keys.clear(); touch.mx = touch.my = 0;
  if (document.pointerLockElement) document.exitPointerLock();
  ov.style.display = 'none'; $('fxp').style.display = 'none'; $('poi').style.display = 'none'; $('hint').style.display = 'none';
  // la caméra passe dans le repère du sân (mètres) : plans de coupe et brume à la même échelle
  camera.near = 0.05; camera.far = LOIN_CAM / UNITE; camera.updateProjectionMatrix();
  scene.fog.near = FOG0.near / UNITE; scene.fog.far = FOG0.far / UNITE;
  renderer.shadowMap.enabled = PERF.bong;
}
for (const id of ['btnDaCau', 'btnDaCau2']) $(id)?.addEventListener('click', batDauDaCau);

// ---------- v11 : cờ tướng dans la map ----------
function passerEnMetres() {   // la caméra passe dans le repère de la table (mètres)
  SK?.tat();
  GIU.dong(false); fermerMenu(); $('cdat').style.display = 'none';
  playing = false; P.fly = false; keys.clear(); touch.mx = touch.my = 0;
  if (document.pointerLockElement) document.exitPointerLock();
  ov.style.display = 'none'; $('fxp').style.display = 'none'; $('poi').style.display = 'none'; $('hint').style.display = 'none';
  camera.near = 0.03; camera.far = LOIN_CAM / UNITE; camera.fov = Math.min(FX.fov, 60); camera.updateProjectionMatrix();
  scene.fog.near = FOG0.near / UNITE; scene.fog.far = FOG0.far / UNITE;
  renderer.shadowMap.enabled = PERF.bong;
}
CT = initCoTuong({
  scene, camera, rig, renderer, UNITE, sun, trace, versHammer,
  sunVec: () => H2T(sunDir[0], sunDir[1], Math.max(0.05, sunDir[2])).normalize(),
  camMetres: passerEnMetres,
  retour: (p, yaw) => { retourVisite(p, yaw); document.body.classList.remove('ct'); },
  ouvrirBans: () => MU?.ouvrirListe(),
  indice: (t, ms) => indice(t, ms),
  evenement: o => CS?.evenement(o),
});
if (AV.lib) CT.restaurer(AV.lib);

// ---------- v12 : chơi nhiều người (multi.js) ----------
TB = initTables({ scene, UNITE, H2T, lib: () => AV.lib, present: uid => MU?.present(uid) ?? true });
const muCtx = {
  THREE, scene, camera, canvas, UNITE, H2T, P, EXT, EYE, construire, lireConfig, AV, CT, DC, trace, versHammer, TB,
  batDauDaCauEnLigne,
  indice: (t, ms) => indice(t, ms),
  ouvrirModal: openModal, fermerModal: closeModal,
  viderTouches: () => keys.clear(),
  dangChay: () => keys.has('ShiftLeft') || keys.has('ShiftRight'),
  ovOuvert: () => ov.style.display !== 'none' || vr.on || vr.cb || modal,
  teleporter: diDen,
};
// ---------- v18 : đánh bài (bai/bai_map.js) ----------
BAI = initBai({
  scene, camera, rig, renderer, UNITE, trace, versHammer, H2T, AV,
  camMetres: passerEnMetres,
  retour: (p, yaw) => { retourVisite(p, yaw); document.body.classList.remove('baiOn'); },
  indice: (t, ms) => indice(t, ms),
  MU: () => MU,
  avantBai: () => { if (DC?.actif) DC.sortir(); if (CT?.actif) CT.sortir(); },
});
muCtx.BAI = BAI;
muCtx.moiBai = uid => { if (!BAI.actif) batDauBai(); if (BAI.actif) BAI.moiNguoi(uid); };
MU = initMulti(muCtx);
// ---------- v17 : vào trường, 🎮 Game, 👥 Trong trường, 💬 Tin nhắn, link vào game (truong.js) ----------
TR = initTruong({
  MU, MU_ctx: muCtx, CT, DC, BAI, batDauBai, P, UNITE, indice: (t, ms) => indice(t, ms), openModal, closeModal, batDauDaCau, batDauCoTuong,
  ovOuvert: () => ov.style.display !== 'none' || vr.on || vr.cb || modal,
  montrerHoSo: () => { playing = false; if (document.pointerLockElement) document.exitPointerLock(); ov.style.display = 'grid'; ov.classList.add('pause'); go.textContent = 'Lưu và tiếp tục'; setTimeout(() => $('hsTen').focus(), 50); },
});
$('btnAide').addEventListener('click', () => openModal('aide'));
// ---------- v19 : 📤 chia sẻ sự kiện (ảnh + video vài giây cuối) ----------
CS = initChiaSe({ renderer, enJeu: () => !!(DC?.actif || CT?.actif || BAI?.actif), uid: () => MU?.uid, openModal, closeModal, indice: (t, ms) => indice(t, ms) });
// ---------- v22 : 📺 chế độ khán giả (phát màn hình, xem bằng mã) ----------
XM = initXem({ THREE, renderer, scene, camera, MU, openModal, indice: (t, ms) => indice(t, ms), vrOn: () => vr.on || vr.cb, cheDo: () => (vr.cb ? 'kinh' : renderer.xr.isPresenting ? 'vr' : 'thuong'),
  heure: () => hour,
  corps: () => (DC?.actif || CT?.actif || BAI?.actif) ? null   // chỗ nhân vật đứng (người xem « xoay quanh » nhìn vào đây)
    : [...H2T(P.pos[0], P.pos[1], P.eyeZ - EXT[2]).toArray(), P.yaw * Math.PI / 180, Math.hypot(P.vel[0], P.vel[1]) / ((AV.cfg?.taille || 1.65) * UNITE), !!AV.p?.objet.visible] });
// v22 : người xem kiểu CS 1.6 (?xem=MÃ) : tự vẽ, lặp lại camera của người được xem
XS = initSpectateur({ THREE, camera, rig, MU, setHour, trace, versHammer, P, EYE, UNITE, AV, canvas, fov: () => FX.fov, fovKinh: () => CBS.fov });
// ---------- v24 (anh LE) : bấm giữ một điểm → những việc làm được ở đó (giu.js) ----------
// ---------- v30 (anh LE) : sân khấu trường (san_khau.js) ----------
SK = initSanKhau({ choTrong, LM, anCot, scene, camera, renderer, canvas, UNITE, H2T, P, EXT, EYE, AV, vr, sun, hemi, FX, trace, patchPost, troiToi, MOBILE, keys, construire, MU: () => MU, CS, camPos,
  indice: (t, ms) => indice(t, ms), openModal, closeModal, libererSouris, reprendreSouris,
  avant: () => { if (DC?.actif) DC.sortir(); if (CT?.actif) CT.sortir(); if (BAI?.actif) BAI.sortir?.(); fermerMenu(); $('cdat').style.display = 'none'; $('poi').style.display = 'none'; P.fly = false; ov.style.display = 'none'; playing = true; } });
for (const [id, f] of [['btnSanKhau', () => SK.moBang()], ['btnGameshow', () => SK.batDau('gameshow')], ['btnChupChung', () => SK.AC.moBang()], ['btnCaNhac', () => SK.batDau('canhac')]]) $(id)?.addEventListener('click', () => { closeModal('gameBox'); f(); });
// ---------- v34 (anh LE) : hội thao, khán giả đứng hành lang (hoi_thao.js) ----------
HT = initHoiThao({ renderer, scene, trace, H2T, LM, sunDir, patchPost, MOBILE, P, EXT, camPos, indice: (t, ms) => indice(t, ms), openModal, closeModal,
  raSan: () => { P.pos = [-800, 560, 22 + EXT[2] + 2]; P.vel = [0, 0, 0]; P.eyeZ = P.pos[2]; P.yaw = 105; P.pitch = 14; P.fly = false; } });
// ---------- v35 (anh LE) : kéo co, cầu lông (the_thao.js) ----------
TT = initTheThao({ scene, camera, H2T, P, EXT, camPos, FX, AV, MU: () => MU, MOBILE, wish, keys, choTrong, trace, openModal, closeModal, libererSouris, reprendreSouris,
  indice: (t, ms) => indice(t, ms), vrOn: () => vr.on || vr.cb, khanGia: co => HT.tam(co), reo: g => HT.kd?.reo?.(g), taiDong: ten => taiDongTac(AV.lib, ten),
  ranh: () => playing && !modal && !SK?.ct && !SK?.may && !vr.on && !vr.cb && !XS?.actif && !DC?.actif && !CT?.actif && !BAI?.actif && ov.style.display === 'none',
  avant: () => { if (DC?.actif) DC.sortir(); if (CT?.actif) CT.sortir(); if (BAI?.actif) BAI.sortir?.(); if (SK?.ct) SK.tat(); fermerMenu(); $('cdat').style.display = 'none'; $('poi').style.display = 'none'; P.fly = false; ov.style.display = 'none'; playing = true; } });
// ---------- đua xe đạp trên các phố (dua_xe.js) : đi chung chỗ khóa, máy quay, phím với TT ----------
let perfCu = null;
const veNhe = q => {   // lúc đua xe : đổi tạm mức vẽ, xong trả lại ; không ghi vào cài đặt của người chơi
  if (perfCu) { Object.assign(PERF, perfCu); perfCu = null; } if (q) { perfCu = { ...PERF }; for (const k in q) PERF[k] = typeof q[k] === 'number' ? Math.min(PERF[k], q[k]) : q[k]; }
  const pr = Math.min(devicePixelRatio, 2) * PERF.res; if (Math.abs(renderer.getPixelRatio() - pr) > 1e-3) { renderer.setPixelRatio(pr); tailleJeu(); }
};
const DX = initDuaXe({ veNhe, scene, camera, camPos, P, EXT, AV, TPh, MU: () => MU, MOBILE, keys, trace, choTrong, openModal, closeModal, libererSouris, reprendreSouris, canKhu, khu, TT, indice: (t, ms) => indice(t, ms), vrOn: () => vr.on || vr.cb,
  ranh: () => playing && !modal && !TT.khoa && !SK?.ct && !SK?.may && !vr.on && !vr.cb && !XS?.actif && !DC?.actif && !CT?.actif && !BAI?.actif && ov.style.display === 'none',
  avant: () => { if (TT.van) TT.thoat(true); if (DC?.actif) DC.sortir(); if (CT?.actif) CT.sortir(); if (BAI?.actif) BAI.sortir?.(); if (SK?.ct) SK.tat(); fermerMenu(); $('cdat').style.display = 'none'; $('poi').style.display = 'none'; P.fly = false; ov.style.display = 'none'; playing = true; } });
const GIU = initGiu({
  THREE, canvas, camera, trace, P, UNITE,
  duoc: () => playing && !modal && !TT?.khoa && !SK?.khoa && !SK?.may && !vr.on && !vr.cb && !XS?.actif && !DC?.actif && !CT?.actif && !BAI?.actif && ov.style.display === 'none',
  libererSouris, reprendreSouris,
  arreterMarche: () => { touch.mx = touch.my = 0; },
  souvenirs, showSouvenir, newSouvenir,
  nguoi: (x, y) => MU?.chercher(x, y), tenNguoi: uid => MU?.autres.get(uid)?.d?.nom, moNguoi: uid => MU?.ouvrirMenu(uid),
  banCo: p => CT?.posee && !CT.actif && CT.distance(p) < 1.2, ngoiCo: () => batDauCoTuong(),
});
// ---------- v37 (anh LE) : nhìn cả thành phố từ trên cao (tren_cao.js) ----------
TC = initTrenCao({ camera, canvas, P, EXT, TPh, trace, FX, LOIN_CAM, indice: (t, ms) => indice(t, ms), teleporter: muCtx.teleporter,
  duoc: () => playing && !modal && !TT?.khoa && !SK?.actif && !SK?.may && !vr.on && !vr.cb && !XS?.actif && !DC?.actif && !CT?.actif && !BAI?.actif && ov.style.display === 'none',
  vao: () => { libererSouris(); fermerMenu(); keys.clear(); touch.mx = touch.my = 0; P.vel = [0, 0, 0]; playing = false; }, ra: () => { playing = true; reprendreSouris(); } });
{ const vao = TC.vao; TC.vao = () => Promise.all([canKhu('truong'), canKhu('pho')]).then(() => vao.call(TC), () => {}); }   // từ trên cao thấy cả trường lẫn thành phố
$('btnTrenCao').addEventListener('click', () => { $('btnTrenCao').blur(); TC.vao(); });
function indice(t, ms = 2500) { const h = $('hint'); h.textContent = t; h.style.display = 'block'; clearTimeout(indice.t); indice.t = setTimeout(() => { h.style.display = 'none'; }, ms); }
function batDauCoTuong() {
  if (!AV.lib) { indice('Đang tải nhân vật, chờ một chút…', 1500); return; }
  if (vr.on || vr.cb) { indice('Chưa đánh cờ trong kính được: thoát kính (H) rồi bấm lại.'); return; }
  const t = trace(P.pos, [P.pos[0], P.pos[1], P.pos[2] - 300]);
  const pieds = H2T(P.pos[0], P.pos[1], t.end[2] - EXT[2]);
  const r = CT.entrer(pieds, P.yaw * Math.PI / 180, AV.lib);
  if (r === 'etroit') indice('Chỗ này chật quá: cần khoảng 2 m trống phía trước để đặt bàn và hai ghế. Ra chỗ rộng hơn rồi bấm C.', 3500);
}
for (const id of ['btnCoTuong', 'btnCoTuong2']) $(id)?.addEventListener('click', batDauCoTuong);
$('ctDonPres')?.addEventListener('click', e => { e.stopPropagation(); if (CT.donBan()) indice('Đã dọn bàn cờ.', 2000); });   // anh LE : dọn bàn tạo nhầm
// v18 : đánh bài ngay chỗ đang đứng
function batDauBai() {
  if (!AV.lib) { indice('Đang tải nhân vật, chờ một chút…', 1500); return; }
  if (vr.on || vr.cb) { indice('Chưa đánh bài trong kính được: thoát kính (H) rồi bấm lại.'); return; }
  if (DC?.actif) DC.sortir();
  if (CT?.actif) CT.sortir();
  const t = trace(P.pos, [P.pos[0], P.pos[1], P.pos[2] - 300]);
  const pieds = H2T(P.pos[0], P.pos[1], t.end[2] - EXT[2]);
  const r = BAI.entrer(pieds, P.yaw * Math.PI / 180);
  if (r === 'etroit') indice('Chỗ này chật quá: cần khoảng 2 m trống quanh chỗ đứng để kê bàn và bốn ghế. Ra chỗ rộng hơn rồi bấm X.', 3500);
}
$('btnBai')?.addEventListener('click', batDauBai);
// kính điện thoại : deux boutons par-dessus l'image, pour sortir du kính ou ouvrir le menu sans en sortir
$('cbThoat').addEventListener('click', e => { e.stopPropagation(); stopCardboard(); });
$('cbMenu').addEventListener('click', e => {
  e.stopPropagation();
  if (DC.actif) { DC.ouvrirMenu('Chơi tiếp'); return; }
  playing = false; vr.walk = false; document.body.classList.add('cbmenu'); ov.style.display = 'grid'; go.textContent = 'Tiếp tục';
});
go.addEventListener('click', () => document.body.classList.remove('cbmenu'));
addEventListener('contextmenu', e => { if (DC?.actif && vr.on) { e.preventDefault(); DC.tang(); } });

function syncCamera() {
  rig.position.copy(H2T(P.pos[0], P.pos[1], P.eyeZ + EYE));
  if (vr.cb) {
    rig.rotation.set(0, vr.yaw * Math.PI / 180, 0); camera.position.set(0, 0, 0); camera.quaternion.copy(cb.q);
    camera.updateMatrixWorld(true);
    camera.getWorldDirection(tmpDir);
    P.yaw = Math.atan2(-tmpDir.z, tmpDir.x) * 180 / Math.PI;
  } else if (vr.on) {
    rig.rotation.set(0, vr.yaw * Math.PI / 180, 0);
    camera.updateMatrixWorld(true);
    camera.getWorldDirection(tmpDir);              // le regard décide de la direction de marche
    P.yaw = Math.atan2(-tmpDir.z, tmpDir.x) * 180 / Math.PI;
  } else if (TC?.on) { TC.datMay(rig, H2T); AV.dist = 100;   // v37
  } else if (TT?.may || SK?.may) {   // v30 : máy quay của sân khấu (mở màn, chụp ảnh chung)
    const m = TT?.may || SK.may; rig.rotation.set(0, 0, 0); rig.position.copy(H2T(...m.p)); camera.position.set(0, 0, 0);
    camera.rotation.set(m.pitch * Math.PI / 180, (m.yaw - 90) * Math.PI / 180, 0); AV.dist = 100;
  } else {
    rig.rotation.set(0, 0, 0); camera.position.set(0, 0, 0);
    camera.rotation.set(P.pitch * Math.PI / 180, (P.yaw - 90) * Math.PI / 180, 0);
    if (AV.vue3 && AV.p && !P.fly) camera3(frameDt); else AV.dist = 0;
  }
  rig.updateMatrixWorld(true); camera.getWorldPosition(camPos);
}
// nhóm cho bảng chi tiết (🔍) : gộp tên lưới thành loại dễ hiểu
const NHOM_TS = [[/^nha_xa/, 'nhà xa (khối)'], [/^nha_nho/, 'nhà: chi tiết nhỏ'], [/^nha/, 'nhà'], [/loi_pho/, 'lõi phố'], [/^cay|bui|thien_tue|_la$|_cay$|rao_cay|cay_leo|lieu|arbre/, 'cây'], [/^cot_day_anh/, 'dây quấn cột (ảnh)'], [/^cot_dien|day_dien|day_nha|day_/, 'cột, dây điện'], [/^xe|than_xe|xe_dung/, 'xe'], [/anh_cua/, 'ảnh cửa, biển'], [/vet_/, 'vết bẩn mặt đất'], [/^thanh_pho$/, 'thành phố: vật khác'], [/^chu|bien/, 'chữ, biển hiệu']];
const TS = window.__TS = initThongSo(renderer, { THREE, canh: () => [scene, camera], nhom: (n, m) => { for (const [r, t] of NHOM_TS) if (r.test(n)) return t; let p = m; while (p && p !== TPh.nhom) p = p.parent; if (p) return n; let q = m; while (q.parent && q.parent !== scene && q.parent !== world) { if (q.userData.perso) return 'nhân vật'; q = q.parent; } if (q.userData.perso) return 'nhân vật'; return q.name ? 'ngoài thành phố: ' + q.name : q === m && !n ? 'map trường' : 'ngoài thành phố: ' + (n || 'không tên'); }, extra: () => `v13 : ${CULL.vus}/${CULL.total} phần bản đồ trong tầm (${(CULL.tris / 1000).toFixed(0)}k tam giác)` + (!VIS ? ' · chưa có bảng vis' : !PERF.vis ? ' · tắt bỏ vật bị che' : CULL.ok ? ' · bỏ vật bị che : bật' : ' · chỗ này chưa tính vis') });
function frame(now) {
  TS.moiKhung();
  now = now || performance.now();
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now; frameDt = dt;
  if (TC?.on && !TC.khung(dt)) return;   // v37 : nhìn từ trên cao mà không có gì đổi thì khỏi vẽ lại
  if ((playing || vr.on) && !modal && !DC?.actif && !CT?.actif && !BAI?.actif) { if (TT?.khoa) NG.tf = 0; else nghieng(dt); if (!SK?.khoa && !TT?.khoa) { const cu = [...P.pos]; for (let s = 0; s < 2; s++) update(dt / 2); tachNguoi(dt); SK?.chan(cu); HT?.chan(); } if (!SK?.actif && !TT?.khoa) { checkPoi(); checkSouv(); } } else NG.tf = 0;
  ngEtat();
  const t = now / 1000;
  for (const o of souvenirs) o.orb.position.y = 58 + Math.sin(t * 1.7 + o.s.x) * 4;
  for (const m of markers) { m.grp.visible = !SK?.actif && !TT?.khoa; m.gem.rotation.y = t * 1.5; m.gem.position.y = 60 + Math.sin(t * 2 + m.p.x) * 6; }
  CT?.image(dt); BAI?.image(dt);
  MU?.image(dt); TB?.image(dt);
  SK?.image(dt); TT?.image(dt);
  if (DC?.actif) { DC.image(dt); rig.updateMatrixWorld(true); camera.getWorldPosition(camPos); }
  else if (CT?.actif || BAI?.actif) { rig.updateMatrixWorld(true); camera.getWorldPosition(camPos); }
  else if (XS?.actif) { XS.camera(now, dt); rig.updateMatrixWorld(true); camera.getWorldPosition(camPos); }   // v22 : người xem
  else syncCamera();
  // près d'une table posée : proposer de s'asseoir
  if (CT?.posee && !CT.actif && playing) {
    const proche = CT.distance(H2T(P.pos[0], P.pos[1], P.pos[2] - EXT[2])) < 1.6;
    $('ctProche').style.display = proche ? 'block' : 'none';
  } else $('ctProche').style.display = 'none';
  majAvatar(dt);
  if (XS?.actif) XS.apresAvatars();
  $('coords').textContent = `x ${P.pos[0].toFixed(0)}  y ${P.pos[1].toFixed(0)}  z ${(P.pos[2] - EXT[2]).toFixed(0)}`;
  dispatchEvent(frameEv);
  HT?.image(dt);
  SK?.anhSang();
  ombresPromenade();
  if (DC?.actif) DC.soleil();
  if (CT?.actif) CT.soleil();
  vrPanelFollow();
  if (vr.cb) renderStereo();
  else {
    if (renderer.xr.isPresenting) {   // casque WebXR : l'angle de vue réglé agit comme un zoom autour du centre de chaque œil
      renderer.xr.cameraAutoUpdate = false; renderer.xr.updateCamera(camera);
      const z = Math.tan(FX_DEF.fov / 2 * Math.PI / 180) / Math.tan(CBS.fov / 2 * Math.PI / 180), sh = (CBS.sep - 50) / 50;   // écart : même sens qu'en casque téléphone
      const xc = renderer.xr.getCamera(), cams = [xc, ...xc.cameras];
      for (let i = 0; i < cams.length; i++) {
        const e = cams[i].projectionMatrix.elements;
        e[0] *= z; e[5] *= z; e[8] *= z; e[9] *= z;
        if (i > 0 && xc.cameras.length === 2) e[8] += (i === 1 ? 1 : -1) * sh;   // œil gauche : image vers la gauche, œil droit : vers la droite
        cams[i].projectionMatrixInverse.copy(cams[i].projectionMatrix).invert();
      }
    } else renderer.xr.cameraAutoUpdate = true;
    HU.render(scene, camera);
  }
  XM?.apresRendu();   // v22 : ảnh mắt trái cho người xem khi đeo kính WebXR
  CS?.apresRendu();   // v19 : chụp ảnh / chép khung cho video ngay sau khi vẽ
  if (window.__noLoop) renderer.setAnimationLoop(null);
}
const frameDo = now => { const t = performance.now(); try { frame(now); } finally { TS.ghiKhung(performance.now() - t); } };   // bảng FPS : thời gian JS của cả khung
renderer.setAnimationLoop(frameDo);

// accès pour les tests automatiques
window.__game = { HU, DX, TC, TPh, EXT, trace, choTrong, SK, HT, TT, troiToi, TOI, scene, sun, hemi, sunDisc, frame, DC, CT, MU, TB, TR, CS, BAI, XM, XS, batDauBai, batDauCoTuong, setPlayingRaw: v => { playing = v; }, batDauDaCau, AV, setVue3, refaireAvatar, CBS, THREE, world, camera, renderer, LM, lmKeys, vr, cb, vrShowPoi, vrShowSouv, P, trace, checkPoi, setHour, checkSouv, showSouvenir, store, addSouvMarker, update, syncCamera, render: () => { syncCamera(); dispatchEvent(frameEv); HU.render(scene, camera); }, setPlaying: v => { playing = v; },
  keys, touch, setSpeed, vrPanel, VR_MENU, showVrMenu, respawn, veTruong, khu, canKhu, canCho, startCardboard, stopCardboard, startVR, get vrMenuSel() { return vrMenuSel; }, set vrMenuSel(v) { vrMenuSel = v; }, vrMenuItems,   // v23 : giong.js (lệnh giọng nói)
  lmMaterial, H2T, TRU_CU,   // tru_cong.js (v28)
  scene, sunDir, POST, patchPost, PERF, CHUNKS, EAUX, DO_HO, U_LOD, CUA, chanCua, libererSouris, reprendreSouris,   // cua_lop.js (v29)
  GIU, openModal, closeModal, indice, teleporter: diDen,   // nhac.js (v25)
  get playing() { return playing; }, get modal() { return modal; } };   // v20 : pour ghe_da.js
