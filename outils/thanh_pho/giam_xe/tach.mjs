// tach.mjs vao.glb ra.glb : chỉ lưới gan, ảnh jpeg, chưa nén
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { transformMesh, flatten, dequantize, weld, prune, textureCompress } from '@gltf-transform/functions'; import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer'; import sharp from 'sharp';
await MeshoptDecoder.ready; const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder }); const d = await io.read(process.argv[2]); await d.transform(dequantize(), flatten());
for (const n of d.getRoot().listNodes()) if (n.getMesh() && /xa/.test(n.getName() + n.getMesh().getName())) n.dispose();
for (const e of d.getRoot().listExtensionsUsed()) if (/compression|quant/i.test(e.extensionName)) e.dispose();
for (const n of d.getRoot().listNodes()) if (n.getMesh()) { transformMesh(n.getMesh(), n.getWorldMatrix()); n.setMatrix([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]); }
await d.transform(weld(), prune(), textureCompress({ encoder: sharp, targetFormat: 'jpeg', quality: 96 })); for (const e of d.getRoot().listExtensionsUsed()) if (/webp/i.test(e.extensionName)) e.dispose(); await io.write(process.argv[3], d);
