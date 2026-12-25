// xe Tripo → v37/nha/xe/<ten>.glb : đúng cỡ (dài L mét), đất y = 0, đầu xe +z, hai lưới gan (ảnh 1024) / xa (ảnh 512)
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { flatten, join, weld, dequantize, meshopt, textureCompress, prune, dedup, transformMesh, mergeDocuments, unpartition } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer'; import sharp from 'sharp';
import { execFileSync } from 'node:child_process'; import { mkdtempSync } from 'node:fs'; import { tmpdir } from 'node:os';
const [,, vao, ra, L, quay, tl = '0.14', nuong] = process.argv; await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const d = await io.read(vao); await d.transform(dequantize(), flatten(), join());
for (const e of d.getRoot().listExtensionsUsed()) if (e.extensionName === 'EXT_meshopt_compression') e.dispose();
const R = d.getRoot(), nodes = R.listNodes().filter(n => n.getMesh()); console.log(vao, nodes.length, 'lưới', nodes.map(n => n.getMesh().listPrimitives().map(p => p.getIndices().getCount() / 3)).flat().join());
const n = nodes[0], me = n.getMesh(), P = me.listPrimitives()[0]; const m = n.getWorldMatrix(); transformMesh(me, m); n.setMatrix([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
const pos = P.getAttribute('POSITION').getArray().slice(), nor = P.getAttribute('NORMAL')?.getArray().slice(), N = pos.length / 3, t = +quay * Math.PI / 180, c = Math.cos(t), s = Math.sin(t);
for (const A of [pos, nor]) if (A) for (let i = 0; i < N; i++) { const x = A[i * 3], z = A[i * 3 + 2]; A[i * 3] = x * c + z * s; A[i * 3 + 2] = -x * s + z * c; }
const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < N; i++) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], pos[i * 3 + k]); hi[k] = Math.max(hi[k], pos[i * 3 + k]); }
console.log('cỡ', hi.map((v, i) => (v - lo[i]).toFixed(2)).join(' × ')); const k = +L / (hi[2] - lo[2]); for (let i = 0; i < N; i++) { pos[i * 3] = (pos[i * 3] - (lo[0] + hi[0]) / 2) * k; pos[i * 3 + 1] = (pos[i * 3 + 1] - lo[1]) * k; pos[i * 3 + 2] = (pos[i * 3 + 2] - (lo[2] + hi[2]) / 2) * k; }
P.getAttribute('POSITION').setArray(pos); if (nor) P.getAttribute('NORMAL').setArray(nor);
const mat = P.getMaterial(); mat.setNormalTexture(null).setMetallicRoughnessTexture(null).setOcclusionTexture(null).setEmissiveTexture(null).setMetallicFactor(0).setRoughnessFactor(1);
await d.transform(weld()); me.setName('gan'); n.setName('gan');
// lưới xa : gltfpack giảm mạnh, rồi nướng lại hình 512 (rebake.py, tham số 6) ; UV của Tripo quá vụn để giảm lưới mà giữ hình
const TAM = mkdtempSync(tmpdir() + '/xe_'), [g, x, y] = ['gan', 'xa0', 'xa'].map(t => `${TAM}/${t}.glb`); await d.transform(textureCompress({ encoder: sharp, targetFormat: 'jpeg', quality: 95 }), prune()); await io.write(g, d);
execFileSync('npx', ['gltfpack', '-i', g, '-o', x, '-si', tl, '-sa', '-noq'], { stdio: 'inherit' }); console.log(execFileSync('python3', ['-I', nuong, g, x, y, '512']).toString().trim());
mergeDocuments(d, await io.read(y)); const S = R.listScenes(); for (const s of S.slice(1)) { for (const c of s.listChildren()) { S[0].addChild(c); c.traverse(o => { o.setName('xa'); o.getMesh()?.setName('xa'); }); } s.dispose(); }
await d.transform(unpartition());
await d.transform(dedup(), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [1024, 1024], quality: 82 }), prune(), meshopt({ encoder: MeshoptEncoder, level: 'medium' })); await io.write(ra, d);
