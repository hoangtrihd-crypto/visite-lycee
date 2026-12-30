// Tách xe đạp Tripo (đã có hai bánh rời) thành khung + cụm lái (càng, ghi đông, giỏ, bánh trước) + giò đạp, để bẻ lái và đạp được.
// node tach_xe.mjs xe_dap_chay.glb ra_dir : ghi xe.glb (đủ nét) và xe_nhe.glb (ít tam giác, cho đối thủ)
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { prune, dequantize, weld, simplify, meshopt, textureCompress, unweld } from '@gltf-transform/functions'; import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'; import sharp from 'sharp';
await MeshoptDecoder.ready; await MeshoptEncoder.ready; await MeshoptSimplifier.ready;
const [,, vao, ra] = process.argv, io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
export const TRUC = { y: .98, z: .322, nghieng: .215 }, GIO = [.322, -.078];   // trục lái qua (y, z), nghiêng ra trước khi xuống ; trục giò (y, z)
async function lam(ti, ten) {
  const d = await io.read(vao), R = d.getRoot(); for (const a of R.listAnimations()) { for (const c of a.listChannels()) c.dispose(); for (const s of a.listSamplers()) s.dispose(); a.dispose(); }
  await d.transform(dequantize());
  const nut = Object.fromEntries(R.listNodes().map(n => [n.getName(), n])), S = R.listScenes()[0], buf = R.listBuffers()[0];
  const goc = nut.xe_dap, truoc = nut.banh_truoc, sau = nut.banh_sau, than = nut.than_xe, hubT = truoc.getTranslation(), hubS = sau.getTranslation();
  const duaVe = (n, tam) => { const m = n.getWorldMatrix(); for (const p of n.getMesh().listPrimitives()) { const a = p.getAttribute('POSITION'), b = p.getAttribute('NORMAL'), P = new Float32Array(a.getCount() * 3), t = [];   // tỉ lệ đều, không xoay
    for (let i = 0; i < a.getCount(); i++) { a.getElement(i, t); for (let k = 0; k < 3; k++) P[i * 3 + k] = t[0] * m[k] + t[1] * m[4 + k] + t[2] * m[8 + k] + m[12 + k] - tam[k]; } a.setArray(P).setNormalized(false); if (b) p.setAttribute('NORMAL', b); } };
  duaVe(than, [0, 0, 0]); const mt = truoc.listChildren()[0], ms = sau.listChildren()[0]; duaVe(mt, hubT); duaVe(ms, hubS);
  const p0 = than.getMesh().listPrimitives()[0], P = p0.getAttribute('POSITION').getArray(), I = p0.getIndices().getArray(), ds = { than: [], lai: [], gio: [] };
  // hợp thành mảnh liền nhau để phần nào ra phần ấy ở chỗ giò đạp
  for (let i = 0; i < I.length; i += 3) { const c = [0, 1, 2].map(k => (P[I[i] * 3 + k] + P[I[i + 1] * 3 + k] + P[I[i + 2] * 3 + k]) / 3), [x, y, z] = c, zt = TRUC.z + (TRUC.y - y) * TRUC.nghieng, dh = Math.hypot(y - hubT[1], z - hubT[2]);
    const k = x > .042 && y < GIO[0] + .035 && y > .08 && Math.abs(z - GIO[1]) < .1 ? 'gio' : (z > zt - .02 || y > .885 && z > .1 || dh < .385 && z > .17 && y < .7 && Math.abs(x) < .06 && dh > .3) ? 'lai' : 'than'; ds[k].push(I[i], I[i + 1], I[i + 2]); }
  console.log(ten, Object.fromEntries(Object.entries(ds).map(([k, v]) => [k, v.length / 3])));
  const mat = p0.getMaterial().setMetallicFactor(0).setRoughnessFactor(.6), tam = { than: [0, 0, 0], lai: [0, TRUC.y, TRUC.z], gio: [0, ...GIO] };
  const N = {}; for (const [k, v] of Object.entries(ds)) { const p = d.createPrimitive().setMaterial(mat).setIndices(d.createAccessor().setType('SCALAR').setArray(new Uint32Array(v)).setBuffer(buf)); for (const s of p0.listSemantics()) { const a = p0.getAttribute(s).clone(); if (s === 'POSITION') { const q = a.getArray().slice(); for (let i = 0; i < q.length; i++) q[i] -= tam[k][i % 3]; a.setArray(q); } p.setAttribute(s, a); } N[k] = d.createNode(k).setMesh(d.createMesh(k).addPrimitive(p)).setTranslation(tam[k]); }
  const bt = d.createNode('banh_truoc').setMesh(mt.getMesh()).setTranslation(hubT.map((v, i) => v - tam.lai[i])), bs = d.createNode('banh_sau').setMesh(ms.getMesh()).setTranslation(hubS);
  for (const n of [...goc.listChildren()]) { for (const c of n.listChildren()) c.dispose(); n.dispose(); } N.lai.addChild(bt); for (const n of [N.than, N.lai, N.gio, bs]) goc.addChild(n);
  await d.transform(prune(), weld()); if (ti < 1) await d.transform(simplify({ simplifier: MeshoptSimplifier, ratio: ti, error: .012 }));
  let n = 0; for (const m of R.listMeshes()) for (const p of m.listPrimitives()) n += p.getIndices().getCount() / 3;
  await d.transform(textureCompress({ encoder: sharp, targetFormat: 'webp', quality: 86, resize: ti < 1 ? [512, 512] : [1024, 1024] }), prune(), meshopt({ encoder: MeshoptEncoder, level: 'medium' })); await io.write(`${ra}/${ten}`, d); console.log(ten, n, 'tam giác', hubT, hubS);
}
await lam(1, 'xe.glb'); await lam(.24, 'xe_nhe.glb');
