// Bỏ vẽ khối thành phố bị nhà che (đo ngay trên card đồ họa, không cần tính trước, nên phố mới thêm vào cũng tự có).
// Sau khi vẽ xong một khung hình, vẽ thêm hộp bao (không ra màu, không ghi chiều sâu) của một số khối, hỏi card đồ họa
// « hộp này có điểm nào lộ ra không » (occlusion query). Khối không lộ thì khung sau thôi vẽ, cho tới lần hỏi lại.
// - Khối trong vòng GAN (m) quanh người chơi luôn vẽ, không hỏi.
// - Khối vừa lọt vào khung nhìn (quay người) được vẽ ngay, rồi mới hỏi lại : không có chỗ trống khi quay.
// - Mỗi khung hỏi tối đa SO hộp, lâu chưa hỏi thì hỏi trước ; khối đang bị che được hỏi lại nhanh gấp 4, nên lộ ra trễ ít.
// - Nếu vài khung liền không đo được (chế độ kính, VR, chụp ảnh…) thì bỏ hết kết quả cũ, vẽ đủ.
// Dùng : const ck = taoCheKhuat({ renderer, scene, o, MET }) ; trong vòng ẩn hiện : c.m.visible = v && !ck.an(c) ; mỗi khung ck.khung(bat).
// o : danh sách { m, c (tâm), r (bán kính) } của thanh_pho.js ; khối mới của luồng khác cứ thêm vào o là tự được xét.
import * as THREE from 'three';

// Hỏi bằng « vỏ » : các hộp nhỏ ôm sát từng cụm tam giác (ô ONHO m) của chính khối, không phải một hộp to : một dãy nhà dài
// có hộp bao chọc qua mái nhà phía trước nên luôn « lộ », còn vỏ thì không. Vỏ làm dần (VO_KHUNG khối mỗi khung), xong thì dùng.
// Nhóm thêm (ck.them) : mục { m, hbL (Box3 trong toạ độ của m), xaOk } không ẩn hiện m, chỉ đo (cây phố theo ô : cay_ve.js).
export function taoCheKhuat({ renderer, scene, goc: GOC = null, o = [], MET = 39.37, SO = 64, GAN = 40, ONHO = 8, VO_KHUNG = 12 }) {
  const gl = renderer.getContext();
  if (!gl.createQuery || !('ANY_SAMPLES_PASSED_CONSERVATIVE' in gl)) return { an: () => false, khung() {} };
  const vat = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide });
  const hop = new THREE.BoxGeometry(1, 1, 1), canh = new THREE.Scene(); canh.matrixWorldAutoUpdate = false;
  const kho = [], dangHoi = new Map(), F = new THREE.Frustum(), PV = new THREE.Matrix4(), B = new THREE.Box3(), V = new THREE.Vector3();
  let khungSo = 0, lanDo = -99, bat = false, cam = null, TL = 0;
  const may = i => { let m = kho[i]; if (!m) { m = kho[i] = new THREE.Mesh(hop, vat); m.matrixAutoUpdate = false; m.frustumCulled = false;
    m.onBeforeRender = () => { const q = gl.createQuery(); gl.beginQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE, q); m.userData.q = q; };
    m.onAfterRender = () => { TK.ve++; gl.endQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE); dangHoi.set(m.userData.c, m.userData.q); }; } return m; };
  const hopCua = c => { if (!c.hb) { TL ||= new THREE.Vector3().setFromMatrixScale((GOC || c.m).matrixWorld).x;   /* GOC : nhóm world (đơn vị map) */ if (c.dong) c.hb = new THREE.Box3().setFromObject(c.m).expandByScalar(.3 * MET * TL); else if (c.hbL) c.hb = c.hbL.clone().applyMatrix4(c.m.matrixWorld); else { const g = c.m.geometry; if (!g.boundingBox) g.computeBoundingBox(); c.hb = g.boundingBox.clone().applyMatrix4(c.m.matrixWorld).expandByScalar(1.5 * MET * TL); } } return c.hb; };
  const them = [], UNG = []; let layDong = null;   // UNG : dùng lại mỗi khung, khỏi tạo mảng mới (bớt dọn rác gây giật)
  let lamVo = 0;
  // vỏ : các hộp (ô ONHO m) ôm tam giác của khối, nới .6 m ; null nếu không đáng (ít ô hơn 3, hay khối không phải lưới thường)
  function vo(c) { if (c.vo !== undefined) return c.vo; if (lamVo >= VO_KHUNG) return null; lamVo++;
    const m = c.m, g = m.geometry, P = g?.attributes.position; c.vo = null; if (c.dong || c.hbL || m.isInstancedMesh || m.isBatchedMesh || !P || m.morphTargetInfluences) return null;
    const I = g.index, n = I ? I.count : P.count, S = ONHO * MET, o2 = new Map(), d = .6 * MET, kq = [];
    for (let t = 0; t < n; t += 3) { let x0 = 1e30, y0 = 1e30, z0 = 1e30, x1 = -1e30, y1 = -1e30, z1 = -1e30; for (let k = 0; k < 3; k++) { const v = I ? I.getX(t + k) : t + k, x = P.getX(v), y = P.getY(v), z = P.getZ(v); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
      const key = Math.floor((x0 + x1) / 2 / S) + ',' + Math.floor((z0 + z1) / 2 / S); let b = o2.get(key); if (!b) o2.set(key, b = [1e30, 1e30, 1e30, -1e30, -1e30, -1e30]); if (x0 < b[0]) b[0] = x0; if (y0 < b[1]) b[1] = y0; if (z0 < b[2]) b[2] = z0; if (x1 > b[3]) b[3] = x1; if (y1 > b[4]) b[4] = y1; if (z1 > b[5]) b[5] = z1; }
    if (o2.size < 3 || o2.size > 4000) return null;
    const Q = [], hp = hop.attributes.position, hi = hop.index; c.voHop = []; for (const b of o2.values()) { c.voHop.push(new THREE.Box3(new THREE.Vector3(b[0] - d, b[1] - d, b[2] - d), new THREE.Vector3(b[3] + d, b[4] + d, b[5] + d)).applyMatrix4(m.matrixWorld)); const cx = (b[0] + b[3]) / 2, cy = (b[1] + b[4]) / 2, cz = (b[2] + b[5]) / 2, sx = b[3] - b[0] + 2 * d, sy = b[4] - b[1] + 2 * d, sz = b[5] - b[2] + 2 * d; for (let k = 0; k < hi.count; k++) { const v = hi.getX(k); Q.push(cx + hp.getX(v) * sx, cy + hp.getY(v) * sy, cz + hp.getZ(v) * sz); } }
    const gv = new THREE.BufferGeometry(); gv.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); gv.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e12); return c.vo = gv; }   // TL : world có thể thu nhỏ (đơn vị map → mét)
  function doi() {    // nhận kết quả đã sẵn (thường của một hai khung trước)
    for (const [c, q] of dangHoi) { if (!gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) continue; TK.nhan++; c.che = !gl.getQueryParameter(q, gl.QUERY_RESULT); c.lucHoi = khungSo; gl.deleteQuery(q); dangHoi.delete(c); }
  }
  const TK = { hoi: 0, gui: 0, ve: 0, nhan: 0 };
  function hoi(cm) {
    TK.hoi++; lanDo = khungSo; doi(); PV.multiplyMatrices(cm.projectionMatrix, cm.matrixWorldInverse); F.setFromProjectionMatrix(PV); cm.getWorldPosition(V);
    const ung = UNG; ung.length = 0;
    lamVo = 0; const dong = layDong?.() || []; for (const c of dong) c.hb = null;   // vật chạy (xe) : hộp tính lại mỗi lần
    for (const ds of [o, them, dong]) for (let i = 0; i < ds.length; i++) { const c = ds[i]; const tk = c.xaOk && F.intersectsBox(hopCua(c)); if (tk && !c.trongKhung) c.che = false; c.trongKhung = tk;   // vừa vào khung nhìn : vẽ đã
      if (!tk || dangHoi.has(c) || c.r > 30000 && !vo(c)) continue; const G = GAN * MET * TL; if (hopCua(c).distanceToPoint(V) < G && (!vo(c) || c.voHop.some(b => b.distanceToPoint(V) < G))) { c.che = false; continue; }   // gần : theo vỏ nếu có
      ung.push(c); }
    const uu = c => (khungSo - (c.lucHoi ?? -1e5)) * (c.che ? 4 : 1);   // lâu chưa hỏi thì hỏi trước ; khối đang ẩn hỏi lại nhanh gấp 4 (lộ ra trễ ít)
    ung.sort((a, b) => uu(b) - uu(a));
    const n = Math.min(SO, ung.length); TK.gui += n; canh.children.length = 0;
    for (let i = 0; i < n; i++) { const c = ung[i], m = may(i), h = hopCua(c), v = vo(c); if (v) { m.geometry = v; m.matrixWorld.copy(c.m.matrixWorld); } else { m.geometry = hop; h.getCenter(m.position); h.getSize(m.scale); m.matrix.compose(m.position, m.quaternion, m.scale); m.matrixWorld.copy(m.matrix); } m.userData.c = c; canh.children.push(m); }
    if (!n) return; const tu = renderer.autoClear, sx = renderer.shadowMap.autoUpdate; renderer.autoClear = false; renderer.shadowMap.autoUpdate = false;
    goc.call(renderer, canh, cm); renderer.autoClear = tu; renderer.shadowMap.autoUpdate = sx;
  }
  const goc = renderer.render;
  renderer.render = function (sc, cm) { goc.call(this, sc, cm); if (bat && sc === scene && cm.isPerspectiveCamera && !this.getRenderTarget() && !this.xr.isPresenting) { cam = cm; try { hoi(cm); } catch (e) { console.warn('che khuat', e); bat = false; } } };
  return {
    // c bị che, và kết quả còn mới (đo trong 60 khung gần đây, phép đo vẫn chạy)
    an: c => bat && c.che === true && khungSo - lanDo < 4 && khungSo - (c.lucHoi ?? -1e5) < 60,
    khung(b) { khungSo++; bat = !!b; if (!bat) { for (const c of o) c.che = false; for (const c of them) c.che = false; } },
    them(ds) { them.push(...ds); },
    datO(ds) { o = ds; },   // danh sách khối của thành phố (thanh_pho.js), khi thành phố đã tải
    dong(f) { layDong = f; },   // f() : danh sách { m, dong: 1, xaOk } của vật đang chạy
    get dangHoi() { return dangHoi.size; },
    TK, hoiCo: c => dangHoi.has(c), get soO() { return o.length + them.length; }
  };
}
