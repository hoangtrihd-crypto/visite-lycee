import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { prune, resample, meshopt, dedup } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
import fs from 'fs';
const [inp, out] = process.argv.slice(2);
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const n = (await io.read(inp)).getRoot().listAnimations().length;
fs.mkdirSync(out, { recursive: true });
for (let i = 0; i < n; i++) {
  const doc = await io.read(inp); const root = doc.getRoot();
  const nom = root.listAnimations()[i].getName();
  root.listAnimations().forEach((a, j) => { if (j !== i) { a.listSamplers().forEach(s => { s.getInput()?.dispose(); s.getOutput()?.dispose(); s.dispose(); }); a.listChannels().forEach(c => c.dispose()); a.dispose(); } });
  for (const nd of root.listNodes()) { nd.setMesh(null); nd.setSkin(null); }
  root.listMeshes().forEach(m => m.dispose()); root.listSkins().forEach(s => s.dispose());
  root.listTextures().forEach(t => t.dispose()); root.listMaterials().forEach(m => m.dispose());
  await doc.transform(resample({ tolerance: 1e-4 }), dedup(), prune(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  fs.writeFileSync(`${out}/${nom}.glb`, await io.writeBinary(doc));
}
console.log('ok', n);
