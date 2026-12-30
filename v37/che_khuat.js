// Bỏ vẽ khối thành phố bị nhà che (đo ngay trên card đồ họa, không cần tính trước, nên phố mới thêm vào cũng tự có).
// Sau khi vẽ xong một khung hình, vẽ thêm hộp bao (không ra màu, không ghi chiều sâu) của một số khối, hỏi card đồ họa
// « hộp này có điểm nào lộ ra không » (occlusion query). Khối không lộ thì khung sau thôi vẽ, cho tới lần hỏi lại.
// - Khối trong vòng GAN (m) quanh người chơi luôn vẽ, không hỏi.
// - Khối vừa lọt vào khung nhìn (quay người) được vẽ ngay, rồi mới hỏi lại : không có chỗ trống khi quay.
// - Mỗi khung hỏi tối đa SO hộp ; khối đang bị che được hỏi lại trước, nên lộ ra trễ nhiều nhất vài khung.
// - Nếu vài khung liền không đo được (chế độ kính, VR, chụp ảnh…) thì bỏ hết kết quả cũ, vẽ đủ.
// Dùng : const ck = taoCheKhuat({ renderer, scene, o, MET }) ; trong vòng ẩn hiện : c.m.visible = v && !ck.an(c) ; mỗi khung ck.khung(bat).
// o : danh sách { m, c (tâm), r (bán kính) } của thanh_pho.js ; khối mới của luồng khác cứ thêm vào o là tự được xét.
import * as THREE from 'three';

export function taoCheKhuat({ renderer, scene, o, MET = 39.37, SO = 48, GAN = 40 }) {
  const gl = renderer.getContext();
  if (!gl.createQuery || !('ANY_SAMPLES_PASSED_CONSERVATIVE' in gl)) return { an: () => false, khung() {} };
  const vat = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide });
  const hop = new THREE.BoxGeometry(1, 1, 1), canh = new THREE.Scene(); canh.matrixWorldAutoUpdate = false;
  const kho = [], dangHoi = new Map(), F = new THREE.Frustum(), PV = new THREE.Matrix4(), B = new THREE.Box3(), V = new THREE.Vector3();
  let khungSo = 0, lanDo = -99, bat = false, cam = null, TL = 0;
  const may = i => { let m = kho[i]; if (!m) { m = kho[i] = new THREE.Mesh(hop, vat); m.matrixAutoUpdate = false; m.frustumCulled = false;
    m.onBeforeRender = () => { const q = gl.createQuery(); gl.beginQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE, q); m.userData.q = q; };
    m.onAfterRender = () => { gl.endQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE); dangHoi.set(m.userData.c, m.userData.q); }; } return m; };
  const hopCua = c => { if (!c.hb) { const g = c.m.geometry; if (!g.boundingBox) g.computeBoundingBox(); TL ||= new THREE.Vector3().setFromMatrixScale(c.m.matrixWorld).x; c.hb = g.boundingBox.clone().applyMatrix4(c.m.matrixWorld).expandByScalar(1.5 * MET * TL); } return c.hb; };   // TL : world có thể thu nhỏ (đơn vị map → mét)
  function doi() {    // nhận kết quả đã sẵn (thường của một hai khung trước)
    for (const [c, q] of dangHoi) { if (!gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) continue; c.che = !gl.getQueryParameter(q, gl.QUERY_RESULT); c.lucHoi = khungSo; gl.deleteQuery(q); dangHoi.delete(c); }
  }
  function hoi(cm) {
    lanDo = khungSo; doi(); PV.multiplyMatrices(cm.projectionMatrix, cm.matrixWorldInverse); F.setFromProjectionMatrix(PV); cm.getWorldPosition(V);
    const ung = [];
    for (const c of o) { const tk = c.xaOk && F.intersectsBox(hopCua(c)); if (tk && !c.trongKhung) c.che = false; c.trongKhung = tk;   // vừa vào khung nhìn : vẽ đã
      if (!tk || dangHoi.has(c) || c.r > 30000) continue; if (hopCua(c).distanceToPoint(V) < GAN * MET * TL) { c.che = false; continue; }
      ung.push(c); }
    ung.sort((a, b) => (b.che ? 1e6 : 0) + (khungSo - (b.lucHoi ?? -1e5)) - (a.che ? 1e6 : 0) - (khungSo - (a.lucHoi ?? -1e5)));
    const n = Math.min(SO, ung.length); canh.children.length = 0;
    for (let i = 0; i < n; i++) { const c = ung[i], m = may(i), h = hopCua(c); h.getCenter(m.position); h.getSize(m.scale); m.matrix.compose(m.position, m.quaternion, m.scale); m.matrixWorld.copy(m.matrix); m.userData.c = c; canh.children.push(m); }
    if (!n) return; const tu = renderer.autoClear, sx = renderer.shadowMap.autoUpdate; renderer.autoClear = false; renderer.shadowMap.autoUpdate = false;
    goc.call(renderer, canh, cm); renderer.autoClear = tu; renderer.shadowMap.autoUpdate = sx;
  }
  const goc = renderer.render;
  renderer.render = function (sc, cm) { goc.call(this, sc, cm); if (bat && sc === scene && cm.isPerspectiveCamera && !this.getRenderTarget() && !this.xr.isPresenting) { cam = cm; try { hoi(cm); } catch (e) { console.warn('che khuat', e); bat = false; } } };
  return {
    // c bị che, và kết quả còn mới (đo trong 60 khung gần đây, phép đo vẫn chạy)
    an: c => bat && c.che === true && khungSo - lanDo < 4 && khungSo - (c.lucHoi ?? -1e5) < 60,
    khung(b) { khungSo++; bat = !!b; if (!bat) for (const c of o) c.che = false; },
    get dangHoi() { return dangHoi.size; }
  };
}
