// v30 (anh LE) : màn hình nhỏ ở xa trên trời cho loa trường.
// Luôn ở đúng trên đỉnh đầu, như cách 500 m : đi đâu cũng vậy, ngẩng lên là thấy, nhìn thẳng thì không vướng.
// Khung và tên bài vẽ trong cảnh 3D ; video YouTube là trình phát chính thức đặt lên trên (sk_yt.js), nên chỉ hiện khi không có mái nhà nào chắn.
import * as THREE from 'three';
import { taoYT } from './sk_yt.js';

const RAD = Math.PI / 180, XA = 6000, RONG = 22 * RAD;   // RONG = góc nhìn thấy, bằng một màn hình rộng 195 m ở xa 500 m (19 685) ; vẽ ở 6 000 cho nằm gọn trong tầm vẽ của camera, mắt nhìn y như nhau
export function taoTroi(G) {
  const cha = G.world.parent, w = 2 * XA * Math.tan(RONG / 2), h = w * 9 / 16, nhom = new THREE.Group(); nhom.visible = false; cha.add(nhom);
  const huong = new THREE.Vector3(0, 1, 0), nhin = new THREE.Vector3(), phai = new THREE.Vector3(), len = new THREE.Vector3(), xuong = new THREE.Vector3(0, -1, 0), co = new THREE.Matrix4(); let daXoay = false;
  // hình đúng chiều với người đang ngẩng lên : xoay theo hướng nhìn khi màn hình còn ngoài khung hình, thấy rồi thì đứng yên
  function xoay() {
    G.camera.getWorldDirection(nhin); const ngua = Math.asin(Math.min(1, Math.max(-1, nhin.y))) / RAD; if (daXoay && ngua > 90 - G.camera.fov / 2 - 14) return;
    len.set(-nhin.x, 0, -nhin.z); if (len.lengthSq() < 1e-4) return; len.normalize(); phai.crossVectors(len, xuong); nhom.quaternion.setFromRotationMatrix(co.makeBasis(phai, len, xuong)); daXoay = true;
  }
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 688; const q = cv.getContext('2d'), tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
  const vien = w * .02, chan = h * .16, H = h + 2 * vien + chan, m = new THREE.Mesh(new THREE.PlaneGeometry(w + 2 * vien, H), new THREE.MeshBasicMaterial({ map: tx, fog: false, toneMapped: false })); m.position.y = (vien - vien - chan) / 2; nhom.add(m); m.frustumCulled = false;
  const X = 1024 / (w + 2 * vien), Y = 688 / H;
  let chuCu = null; const hen = () => { chuCu = null; }; document.fonts?.load('700 60px "Be Vietnam Pro"', 'ỄẬ').then(hen, hen);
  const viet = (t, x, y, rong, co) => { q.font = `700 ${co}px "Be Vietnam Pro", system-ui, sans-serif`; while (t.length > 4 && q.measureText(t).width > rong) t = t.replace(/.\s*…$|.$/u, '').trimEnd() + '…'; q.fillText(t, x, y); };
  function ve(ten, ai) {
    if (chuCu === ten + '|' + ai) return; chuCu = ten + '|' + ai; const x0 = vien * X, y0 = vien * Y, W = w * X, HH = h * Y;
    q.fillStyle = '#0b0c12'; q.fillRect(0, 0, 1024, 688); const g = q.createLinearGradient(0, y0, 0, y0 + HH); g.addColorStop(0, '#22336e'); g.addColorStop(1, '#101736'); q.fillStyle = g; q.fillRect(x0, y0, W, HH);
    q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#ffd23c'; q.font = '170px system-ui, sans-serif'; q.fillText('♫', 512, y0 + HH * .36); q.fillStyle = '#fff'; viet(ten, 512, y0 + HH * .7, W * .92, 52);
    q.fillStyle = '#ffd23c'; viet(`♫ ${ten}${ai ? ', ' + ai : ''}`, 512, (y0 + HH + 688) / 2, W, 44); tx.needsUpdate = true;
  }
  // video của đêm ca nhạc không phải YouTube (file, Dropbox) : vẽ thẳng vào cảnh, cùng ảnh với màn sân khấu
  const tam = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ fog: false, toneMapped: false })); tam.position.z = 15; tam.frustumCulled = false; tam.visible = false; nhom.add(tam);
  const goc = [[-w / 2, h / 2], [w / 2, h / 2], [-w / 2, -h / 2], [w / 2, -h / 2]], T = () => new THREE.Vector3(), G3 = goc.map(T), mat = T(), a = T(); let yt = null, thay = false, giau = true, tDo = 0;
  // không có tường, mái nào giữa mắt và cả bốn góc. Map được bọc bằng tường trời cao tới z 1024 : chỗ chạm mà bên trên đặc tới tận trần là tường trời, bỏ qua (nhà cao nhất chỉ tới z 760)
  const O = [0, 0, 0], ngang = p => { const L = 2500 / a.copy(p).sub(mat).length(), r = G.trace([mat.x, -mat.z, mat.y], [mat.x + a.x * L, -(mat.z + a.z * L), mat.y + a.y * L], O); if (r.frac >= 1 || r.end[2] > 800) return true;
    const k = 12 / Math.max(.05, Math.hypot(a.x, a.z)), x = r.end[0] + a.x * k, y = r.end[1] - a.z * k, t = G.trace([x, y, 1010], [x, y, r.end[2]], O); return t.start || t.frac < .05; };
  return {
    // phát một video YouTube ; trả về { chay, vol(0…1), vt, tua, dung } như các máy phát khác của loa
    phat(v, tu, { onLoi, onChay } = {}) {
      yt ||= taoYT({ W: 480, H: 270, camera: G.camera, canvas: document.getElementById('cv'), goc: [new THREE.Vector3(-1, 1, 0), new THREE.Vector3(1, 1, 0), new THREE.Vector3(-1, -1, 0)] });
      return new Promise((ok, ko) => {
        setTimeout(() => ko(Error('cham')), 20000);
        yt.chieu(v, tu, { khiChay: onChay, khiLoi: k => { onLoi?.(k); ko(Error('yt ' + k)); },
          khiSan: p => ok({ chay: () => p.playVideo(), vol: x => p.setVolume(Math.round(x * 100)), vt: () => (p.getPlayerState() === 1 ? p.getCurrentTime() : null), tua: s => p.seekTo(s, true), dung() { if (yt.may === p) yt.tat(); } }) }).catch(ko);
      });
    },
    tat() { yt?.tat(); },
    // kính điện thoại : mỗi mắt một trình phát (game.js gọi khi vẽ từng mắt)
    imageMat(i, r, cat, an) { yt?.imageMat(i, r, cat, an || giau); },
    get thay() { return thay; }, nhom,
    image(b, coVideo, an, sk = null) {   // sk = { yt, tex } : video của chương trình ca nhạc đang chiếu trên trời (san_khau.js)   // gọi mỗi khung hình ; b = { ten, ai } hoặc null
      const y = sk ? sk.yt : yt, man = b && coVideo && !sk ? G.SK?.gocLoa : null, doi = !!G.vr?.cb, ban = doi && !!G.SK?.yt?.co;   // đang xem phim YouTube ở sân khấu : máy khỏi phải chạy bốn trình phát
      if (sk) yt?.image(true); tam.visible = !!sk?.tex; if (sk?.tex && tam.material.map !== sk.tex) { tam.material.map = sk.tex; tam.material.needsUpdate = true; }
      nhom.visible = !!b && !man; if (!b) { thay = false; giau = true; yt?.image(true); return; }
      if (man) { thay = true; giau = an; if (!yt?.co) return; yt.datCo(960, 540); yt.datGoc(man); G.SK.ytLoa = yt; yt.chiaDoi(doi && !ban); if (!doi) yt.image(an); return; }   // đêm ca nhạc : video nằm trên màn sân khấu
      yt?.datSau(false); ve(b.ten, b.ai); xoay(); cha.updateMatrixWorld(); G.camera.getWorldPosition(mat); cha.worldToLocal(mat); nhom.position.copy(mat).addScaledVector(huong, XA); nhom.updateMatrixWorld(true);
      if (!coVideo || !y?.co) { giau = true; y?.image(true); return; } const n = performance.now(); goc.forEach(([x, y], i) => G3[i].set(x, y, 20).applyMatrix4(nhom.matrix));
      if (n - tDo > 120) { tDo = n; thay = G3.every(ngang); }
      y.datCo(480, 270); y.datGoc(G3.slice(0, 3).map(p => p.applyMatrix4(cha.matrixWorld)));
      if (sk) { y.datKhuat(!thay); return; }   // máy chiếu của sân khấu tự vẽ hình
      giau = an || !thay || ban; yt.chiaDoi(doi && !ban); if (!doi) yt.image(giau);
    },
  };
}
