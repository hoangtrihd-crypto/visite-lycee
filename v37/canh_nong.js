// v37 (anh LE) : nhà hai bên phố Canh Nông, đoạn giữa Hai Bà Trưng và cái ngõ cạnh trường, vẽ từng nhà.
// Hình, ảnh và ánh sáng do outils/thanh_pho/nha_canh_nong.py làm ra (tp/canh_nong*).
import * as THREE from 'three';

const anh = async u => { const r = await fetch(u); if (!r.ok) throw new Error(u + ' : ' + r.status); return createImageBitmap(await r.blob(), { colorSpaceConversion: 'none' }); };

// lăng trụ đứng, đáy là đa giác lồi bất kì → [mins, maxs, các mặt] cho hàm trace
export function langTru({ p, z: [z0, z1] }) {
    const X = p.map(q => q[0]), Y = p.map(q => q[1]), lo = [Math.min(...X), Math.min(...Y), z0], hi = [Math.max(...X), Math.max(...Y), z1], cx = X.reduce((a, b) => a + b) / p.length, cy = Y.reduce((a, b) => a + b) / p.length;
    const mat = p.map(([ax, ay], i) => { const [bx, by] = p[(i + 1) % p.length], l = Math.hypot(bx - ax, by - ay); let u = (by - ay) / l, v = (ax - bx) / l; if (u * (cx - ax) + v * (cy - ay) > 0) { u = -u; v = -v; } return [u, v, 0, u * ax + v * ay]; });
    return [lo, hi, [...mat, [1, 0, 0, hi[0]], [-1, 0, 0, -lo[0]], [0, 1, 0, hi[1]], [0, -1, 0, -lo[1]], [0, 0, 1, z1], [0, 0, -1, -z0]]];
}

// nan(x, y) : phần dời [đông, bắc] theo số đo của phố (outils/thanh_pho/nan_pho.py) ; dz : hạ xuống cho khớp vỉa hè chung ; tấm vỉa hè cũ vẽ kèm dãy nhà (cao 32) bỏ, via.py lát lại
export async function taiCanhNong(nan = () => [0, 0], dz = 0) {
  const [J, bin, tex, sang] = await Promise.all([fetch('tp/canh_nong.json').then(r => r.json()), fetch('tp/canh_nong.bin').then(r => r.arrayBuffer()), anh('tp/canh_nong_tex.webp'), anh('tp/canh_nong_sang.webp')]);
  for (const g of J.nhom) { const p = new Float32Array(bin, g.o, g.n * 3); for (let t = 0; t < p.length; t += 9) { if (Math.max(p[t + 1], p[t + 4], p[t + 7]) < 33) { p.fill(0, t, t + 9); p[t + 1] = p[t + 4] = p[t + 7] = -50; for (const j of [0, 3, 6]) { p[t + j] = -4300; p[t + j + 2] = -2060; } continue; } for (let i = t; i < t + 9; i += 3) { const [a, b] = nan(p[i], -p[i + 2]); p[i] += a; p[i + 1] += dz; p[i + 2] -= b; } } }
  J.khoi = J.khoi.filter(k => k.z[1] > 33);
  for (const k of J.khoi) { k.p = k.p.map(([x, y]) => { const [a, b] = nan(x, y); return [x + a, y + b]; }); k.z = [k.z[0], k.z[1] + dz]; }
  const khoi = J.khoi.map(langTru);
  return { J, bin, tex, sang, khoi, bo: new Set(J.bo) };
}

export function dungCanhNong({ J, bin, tex, sang }, vl, maxAniso) {
  const ls = new THREE.Texture(sang); ls.flipY = false; ls.colorSpace = THREE.SRGBColorSpace; ls.generateMipmaps = false; ls.minFilter = THREE.LinearFilter; ls.needsUpdate = true;
  const oc = new OffscreenCanvas(4, 4), cx = oc.getContext('2d', { willReadFrequently: true });
  return J.nhom.map(g => {
    const data = new Uint8Array(g.w * g.h * 4 * g.lop), cot = Math.floor(tex.width / g.w); oc.width = g.w; oc.height = g.h;
    for (let i = 0; i < g.lop; i++) { cx.clearRect(0, 0, g.w, g.h); cx.drawImage(tex, i % cot * g.w, g.y + Math.floor(i / cot) * g.h, g.w, g.h, 0, 0, g.w, g.h); data.set(cx.getImageData(0, 0, g.w, g.h).data, i * g.w * g.h * 4); }
    const t = new THREE.DataArrayTexture(data, g.w, g.h, g.lop);
    t.format = THREE.RGBAFormat; t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true; t.anisotropy = Math.min(8, maxAniso); t.needsUpdate = true; t.onUpdate = () => { t.image.data = null; };
    const geo = new THREE.BufferGeometry(); let o = g.o;
    const doc = (ten, A, k, chuan) => { geo.setAttribute(ten, new THREE.BufferAttribute(new A(bin, o, g.n * k), k, chuan)); o += g.n * k * A.BYTES_PER_ELEMENT; };
    doc('position', Float32Array, 3); doc('uv', Float32Array, 2); doc('lmuv', Uint16Array, 2, true); doc('lop', Uint8Array, 1); geo.computeBoundingSphere();
    const m = new THREE.MeshBasicMaterial({ side: g.trong ? THREE.DoubleSide : THREE.FrontSide, alphaTest: g.trong ? 0.5 : 0 });
    m.onBeforeCompile = sh => {
      sh.uniforms.tNha = { value: t }; sh.uniforms.tSang = { value: ls };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 lmuv; attribute float lop; varying vec3 vNha; varying vec2 vSang;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvNha = vec3(uv, lop); vSang = lmuv;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform highp sampler2DArray tNha; uniform sampler2D tSang; varying vec3 vNha; varying vec2 vSang;')
        .replace('#include <map_fragment>', 'vec4 mauNha = texture(tNha, vNha); diffuseColor *= vec4(mauNha.rgb * texture2D(tSang, vSang).rgb, mauNha.a);');
    };
    vl(m, 1.15); m.customProgramCacheKey = () => 'canh_nong' + g.trong;
    const h = new THREE.Mesh(geo, m); h.name = 'canh_nong'; h.matrixAutoUpdate = false; return h;
  });
}
