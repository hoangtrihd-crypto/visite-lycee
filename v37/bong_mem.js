// Bóng mềm nướng sẵn (thử, chỉ bật khi địa chỉ có ?bongmem=1) : lưới điểm 1 m trong không gian, mỗi điểm ghi « nhìn ra xung quanh 12 m bị che bao nhiêu » (kênh 0) và hướng thoáng (kênh 1-3).
// Không gắn với hình của từng nhà : sửa nhà thì bóng mềm chỉ cũ đi một chút, nướng lại ô đó là xong. Không có mặt trời trong đó : một bộ dùng cho mọi giờ.
// Ảnh do outils/thanh_pho/bong_mem/ làm ra. Bốn ảnh xám, mỗi ảnh xếp 24 lớp cao độ thành 5 cột.
import * as THREE from 'three';
export const MEM = new URLSearchParams(location.search).has('bongmem') || new URLSearchParams(location.search).has('kethop');
const RONG = new THREE.Data3DTexture(new Uint8Array([255, 128, 128, 128]), 1, 1, 1); RONG.needsUpdate = true;
const O = 39.37, N = [127, 24, 107], GOC = [-12900, 24, 9400];
export const UM = { uMem: { value: RONG }, uMemK: { value: 0 }, uMemO: { value: new THREE.Vector3(...GOC) }, uMemS: { value: new THREE.Vector3(1 / (N[0] * O), 1 / (N[1] * O), 1 / (N[2] * O)) } };
export const MEM_DAU = 'uniform highp sampler3D uMem; uniform float uMemK; uniform vec3 uMemO, uMemS;';
// og : màu trước khi nhân bóng nắng, = màu × (nen + nang·k) ; phần sáng trời của nó nhân với độ thoáng, phần nắng giữ nguyên. la = lá cây : tấm lá quay lung tung nên không theo hướng
export const memGlsl = la => `if (uMemK > 0.) { vec3 mn = normalize(cross(dFdx(vBongW), dFdy(vBongW))), mp = (vBongW + mn * ${la ? '0.' : '11.8'} - uMemO) * uMemS; vec2 mb = min(mp.xz, 1. - mp.xz); float me = smoothstep(0., .06, min(mb.x, mb.y)) * uMemK;
  if (me > 0.) { vec4 ma = texture(uMem, clamp(mp, 0., 1.)); vec3 mh = (ma.yzw - .50196) / 1.8; float mt = clamp(ma.x + ${la ? '0.' : '2. * dot(mh, mn)'}, 0., 1.), mk = max(0., dot(mn, uBongS));
    vec3 mnen = vec3(.5, .53, .58), troi = mix(vec3(1.1, .98, .82), vec3(.97, 1.03, 1.12), smoothstep(-1., .6, mn.y)) * 1.5 * pow(mt, 1.8);   // mặt nhìn xuống nhận ánh hắt ấm của mặt đường, mặt nhìn lên nhận màu trời
    outgoingLight = max(vec3(0.), outgoingLight - og * mnen / (mnen + vec3(.8, .7, .53) * mk) * (1. - troi) * me + og * mNang * mk * vec3(.3, .21, .05) * me); } }`;
export async function taiMem() {
  if (!MEM) return; const D = new Uint8Array(N[0] * N[1] * N[2] * 4), cot = Math.ceil(Math.sqrt(N[1]));
  await Promise.all([0, 1, 2, 3].map(async k => { const I = await createImageBitmap(await (await fetch(`../v37/tp/bong_mem/tran_hung_dao_${k}.webp`)).blob()), c = new OffscreenCanvas(I.width, I.height), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(I, 0, 0); const d = g.getImageData(0, 0, I.width, I.height).data;
    for (let z = 0; z < N[2]; z++) for (let y = 0; y < N[1]; y++) { let q = (Math.floor(y / cot) * N[2] + z) * I.width + y % cot * N[0], t = (z * N[1] + y) * N[0]; for (let x = 0; x < N[0]; x++) D[(t + x) * 4 + k] = d[(q + x) * 4]; } }));
  const t = new THREE.Data3DTexture(D, N[0], N[1], N[2]); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; UM.uMem.value = t; UM.uMemK.value = 1; globalThis.__mem = UM;
}
